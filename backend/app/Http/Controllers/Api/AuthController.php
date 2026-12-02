<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\BrowserExtensionToken;
use App\Models\Role;
use App\Models\User;
use App\Models\Wishlist;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password as PasswordRule;

class AuthController extends Controller
{
    public function register(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:160', 'unique:users,email'],
            'password' => ['required', 'confirmed', PasswordRule::min(8)],
            'phone' => ['nullable', 'string', 'max:30'],
        ]);

        $userRole = Role::firstOrCreate(
            ['slug' => 'user'],
            ['name' => 'Shopper', 'description' => 'Default shopper account']
        );

        $user = User::create([
            'role_id' => $userRole->id,
            'name' => $data['name'],
            'email' => strtolower($data['email']),
            'phone' => $data['phone'] ?? null,
            'password' => $data['password'],
            'status' => 'active',
            'notification_preferences' => [
                'email_alerts' => true,
                'push_alerts' => true,
                'weekly_digest' => true,
                'coupon_updates' => true,
            ],
            'last_login_at' => now(),
        ]);

        Wishlist::create([
            'user_id' => $user->id,
            'name' => 'My Smart Wishlist',
            'is_default' => true,
        ]);

        // Send verification notification gracefully (falls back cleanly if SMTP not configured)
        try {
            $user->sendEmailVerificationNotification();
        } catch (\Throwable) {
            // Do not block registration if local mail transport is log/unconfigured
        }

        $token = $user->createToken('web-auth')->plainTextToken;

        return response()->json([
            'success' => true,
            'message' => 'Account created successfully.',
            'data' => [
                'user' => $user->load('role'),
                'token' => $token,
            ],
        ], 201);
    }

    public function login(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $user = User::with('role')->where('email', strtolower($data['email']))->first();

        if (! $user || ! Hash::check($data['password'], $user->password)) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid email or password.',
            ], 401);
        }

        if ($user->isBlocked()) {
            return response()->json([
                'success' => false,
                'message' => 'Your account is currently blocked.',
            ], 403);
        }

        $user->forceFill(['last_login_at' => now()])->save();
        $token = $user->createToken('web-auth')->plainTextToken;

        AuditLog::create([
            'user_id' => $user->id,
            'action' => 'auth.login',
            'entity_type' => 'User',
            'entity_id' => $user->id,
            'ip_address' => $request->ip(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Signed in successfully.',
            'data' => [
                'user' => $user,
                'token' => $token,
            ],
        ]);
    }

    public function googleLogin(Request $request): JsonResponse
    {
        $data = $request->validate([
            'id_token' => ['required', 'string'],
        ]);

        $clientId = config('services.google.client_id');
        if (! $clientId) {
            return response()->json([
                'success' => false,
                'message' => 'Google OAuth is not configured on this server. Set GOOGLE_CLIENT_ID in .env to enable Google sign-in.',
            ], 503);
        }

        $response = Http::timeout(6)->get('https://oauth2.googleapis.com/tokeninfo', [
            'id_token' => $data['id_token'],
        ]);

        if (! $response->successful()) {
            return response()->json([
                'success' => false,
                'message' => 'Unable to verify Google identity token.',
            ], 401);
        }

        $payload = $response->json();
        if (($payload['aud'] ?? null) !== $clientId || empty($payload['email'])) {
            return response()->json([
                'success' => false,
                'message' => 'Google token audience mismatch.',
            ], 401);
        }

        $userRole = Role::firstOrCreate(['slug' => 'user'], ['name' => 'Shopper']);
        $user = User::firstOrCreate(
            ['email' => strtolower($payload['email'])],
            [
                'role_id' => $userRole->id,
                'name' => $payload['name'] ?? explode('@', $payload['email'])[0],
                'google_id' => $payload['sub'] ?? null,
                'avatar_url' => $payload['picture'] ?? null,
                'email_verified_at' => now(),
                'password' => Str::random(32),
                'status' => 'active',
            ]
        );

        if ($user->isBlocked()) {
            return response()->json(['success' => false, 'message' => 'Account suspended.'], 403);
        }

        $user->forceFill([
            'google_id' => $user->google_id ?: ($payload['sub'] ?? null),
            'last_login_at' => now(),
        ])->save();

        Wishlist::firstOrCreate(['user_id' => $user->id, 'is_default' => true], ['name' => 'My Smart Wishlist']);

        return response()->json([
            'success' => true,
            'data' => [
                'user' => $user->load('role'),
                'token' => $user->createToken('google-oauth')->plainTextToken,
            ],
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()?->currentAccessToken()?->delete();

        return response()->json([
            'success' => true,
            'message' => 'Logged out successfully.',
        ]);
    }

    public function forgotPassword(Request $request): JsonResponse
    {
        $data = $request->validate(['email' => ['required', 'email']]);

        $user = User::where('email', strtolower($data['email']))->first();
        if ($user) {
            try {
                $token = Password::createToken($user);
                $user->sendPasswordResetNotification($token);
            } catch (\Throwable) {
                // Keep generic response to avoid email enumeration
            }
        }

        return response()->json([
            'success' => true,
            'message' => 'If an account matches that email, a password reset link has been sent.',
        ]);
    }

    public function resetPassword(Request $request): JsonResponse
    {
        $data = $request->validate([
            'token' => ['required', 'string'],
            'email' => ['required', 'email'],
            'password' => ['required', 'confirmed', PasswordRule::min(8)],
        ]);

        $status = Password::reset($data, function (User $user, string $password) {
            $user->forceFill([
                'password' => $password,
                'remember_token' => Str::random(60),
            ])->save();
        });

        if ($status !== Password::PASSWORD_RESET) {
            return response()->json([
                'success' => false,
                'message' => __($status),
            ], 422);
        }

        return response()->json([
            'success' => true,
            'message' => 'Password has been reset successfully.',
        ]);
    }

    public function me(Request $request): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => $request->user()->load('role'),
        ]);
    }

    public function updateProfile(Request $request): JsonResponse
    {
        $user = $request->user();

        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'phone' => ['nullable', 'string', 'max:30'],
            'fcm_token' => ['nullable', 'string', 'max:255'],
            'notification_preferences' => ['nullable', 'array'],
        ]);

        $user->update($data);

        return response()->json([
            'success' => true,
            'message' => 'Profile updated successfully.',
            'data' => $user->fresh('role'),
        ]);
    }

    public function updatePassword(Request $request): JsonResponse
    {
        $user = $request->user();
        $data = $request->validate([
            'current_password' => ['required', 'string'],
            'password' => ['required', 'confirmed', PasswordRule::min(8)],
        ]);

        if (! Hash::check($data['current_password'], $user->password)) {
            return response()->json([
                'success' => false,
                'message' => 'Current password is incorrect.',
            ], 422);
        }

        $user->update(['password' => $data['password']]);

        return response()->json([
            'success' => true,
            'message' => 'Password changed successfully.',
        ]);
    }

    public function verifyEmail(Request $request): JsonResponse
    {
        $user = $request->user();
        if (! $user->hasVerifiedEmail()) {
            $user->markEmailAsVerified();
        }

        return response()->json([
            'success' => true,
            'message' => 'Email verified successfully.',
            'data' => $user->fresh('role'),
        ]);
    }

    public function createExtensionToken(Request $request): JsonResponse
    {
        $user = $request->user();
        $rawToken = 'ss_ext_'.Str::random(48);

        BrowserExtensionToken::create([
            'user_id' => $user->id,
            'token_hash' => hash('sha256', $rawToken),
            'device_name' => $request->input('device_name', 'SmartShop Chrome Extension'),
            'extension_version' => $request->input('extension_version', '1.0.0'),
            'expires_at' => now()->addMonths(6),
            'is_active' => true,
        ]);

        $sanctumToken = $user->createToken('chrome-extension')->plainTextToken;

        return response()->json([
            'success' => true,
            'message' => 'Browser extension connected.',
            'data' => [
                'token' => $sanctumToken,
                'extension_key' => $rawToken,
            ],
        ]);
    }
}
