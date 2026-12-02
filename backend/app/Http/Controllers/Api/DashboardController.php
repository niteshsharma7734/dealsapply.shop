<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AppNotification;
use App\Models\PriceAlert;
use App\Models\Product;
use App\Models\Review;
use App\Models\WishlistItem;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        $activeAlertsCount = PriceAlert::where('user_id', $user->id)->where('is_active', true)->count();
        $totalAlertsCount = PriceAlert::where('user_id', $user->id)->count();
        $wishlistItems = WishlistItem::with('product.store')->where('user_id', $user->id)->get();

        // Estimated savings based purely on verified wishlist price drops + original MRP difference
        $estimatedSavings = $wishlistItems->sum(function (WishlistItem $item) {
            if (! $item->product) {
                return 0;
            }
            $savedSinceAdded = max(0, (float) $item->added_price - (float) $item->product->current_price);
            $savedFromMrp = max(0, (float) ($item->product->original_price ?? 0) - (float) $item->product->current_price);

            return max($savedSinceAdded, $savedFromMrp);
        });

        $recentPriceDrops = Product::with('store')
            ->whereNotNull('last_price_drop_at')
            ->orderByDesc('last_price_drop_at')
            ->limit(6)
            ->get();

        $notifications = AppNotification::where('user_id', $user->id)
            ->latest()
            ->limit(8)
            ->get();

        $unreadNotifications = AppNotification::where('user_id', $user->id)
            ->whereNull('read_at')
            ->count();

        return response()->json([
            'success' => true,
            'data' => [
                'stats' => [
                    'tracked_products' => $totalAlertsCount + $wishlistItems->count(),
                    'active_alerts' => $activeAlertsCount,
                    'wishlist_count' => $wishlistItems->count(),
                    'estimated_savings' => round($estimatedSavings, 2),
                    'unread_notifications' => $unreadNotifications,
                ],
                'recent_price_drops' => $recentPriceDrops,
                'notifications' => $notifications,
            ],
        ]);
    }

    public function notifications(Request $request): JsonResponse
    {
        $query = AppNotification::where('user_id', $request->user()->id)->latest();

        if ($request->filled('type')) {
            $query->where('type', $request->string('type'));
        }

        return response()->json([
            'success' => true,
            'data' => $query->paginate(20),
        ]);
    }

    public function markNotificationRead(Request $request, int $id): JsonResponse
    {
        $notification = AppNotification::where('user_id', $request->user()->id)->findOrFail($id);
        $notification->update(['read_at' => now()]);

        return response()->json(['success' => true, 'data' => $notification]);
    }

    public function markAllNotificationsRead(Request $request): JsonResponse
    {
        AppNotification::where('user_id', $request->user()->id)
            ->whereNull('read_at')
            ->update(['read_at' => now()]);

        return response()->json(['success' => true, 'message' => 'All notifications marked as read.']);
    }

    public function submitReview(Request $request): JsonResponse
    {
        $data = $request->validate([
            'product_id' => ['nullable', 'exists:products,id'],
            'rating' => ['required', 'integer', 'min:1', 'max:5'],
            'title' => ['nullable', 'string', 'max:180'],
            'comment' => ['required', 'string', 'min:5', 'max:2000'],
        ]);

        $user = $request->user();
        $review = Review::create([
            'user_id' => $user->id,
            'product_id' => $data['product_id'] ?? null,
            'reviewer_name' => $user->name,
            'reviewer_role' => 'Verified Member',
            'rating' => $data['rating'],
            'title' => $data['title'] ?? null,
            'comment' => $data['comment'],
            'is_verified_purchase' => true,
            'status' => 'approved',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Review submitted successfully.',
            'data' => $review,
        ], 201);
    }
}
