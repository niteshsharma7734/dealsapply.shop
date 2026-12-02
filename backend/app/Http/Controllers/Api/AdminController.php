<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Jobs\CheckTrackedProductsJob;
use App\Jobs\DispatchPriceAlertNotificationJob;
use App\Models\ApiLog;
use App\Models\AuditLog;
use App\Models\Banner;
use App\Models\Category;
use App\Models\ContactMessage;
use App\Models\Coupon;
use App\Models\Deal;
use App\Models\PriceAlert;
use App\Models\PriceAlertLog;
use App\Models\Product;
use App\Models\ProductPrice;
use App\Models\RetailerIntegration;
use App\Models\Review;
use App\Models\Role;
use App\Models\SiteSetting;
use App\Models\Store;
use App\Models\User;
use App\Services\Coupons\CouponService;
use App\Services\PriceTracking\PriceTrackingService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class AdminController extends Controller
{
    public function __construct(
        private readonly PriceTrackingService $trackingService,
        private readonly CouponService $couponService,
    ) {}

    public function dashboard(): JsonResponse
    {
        $failedLogs24h = ApiLog::where('success', false)->where('created_at', '>=', now()->subDay())->count();
        $totalLogs24h = ApiLog::where('created_at', '>=', now()->subDay())->count();

        return response()->json([
            'success' => true,
            'data' => [
                'stats' => [
                    'total_users' => User::count(),
                    'total_products' => Product::count(),
                    'active_trackers' => Product::where('tracking_enabled', true)->count(),
                    'active_alerts' => PriceAlert::where('is_active', true)->count(),
                    'active_coupons' => Coupon::where('is_active', true)->count(),
                    'total_deals' => Deal::count(),
                    'sent_notifications' => PriceAlertLog::where('status', 'sent')->count(),
                    'failed_notifications' => PriceAlertLog::where('status', 'failed')->count(),
                    'api_success_rate' => $totalLogs24h > 0
                        ? round((($totalLogs24h - $failedLogs24h) / $totalLogs24h) * 100, 1)
                        : 100,
                ],
                'recent_api_logs' => ApiLog::with(['integration', 'product'])->latest()->limit(10)->get(),
                'recent_audit_logs' => AuditLog::with('user')->latest()->limit(10)->get(),
                'contact_messages' => ContactMessage::latest()->limit(8)->get(),
            ],
        ]);
    }

    // --- PRODUCTS ---
    public function products(Request $request): JsonResponse
    {
        $query = Product::with(['store', 'category'])->latest();
        if ($request->filled('q')) {
            $term = $request->string('q');
            $query->where('title', 'like', "%{$term}%");
        }

        return response()->json(['success' => true, 'data' => $query->paginate(20)]);
    }

    public function storeProduct(Request $request): JsonResponse
    {
        $data = $request->validate([
            'store_id' => ['required', 'exists:stores,id'],
            'category_id' => ['nullable', 'exists:categories,id'],
            'title' => ['required', 'string', 'max:255'],
            'brand' => ['nullable', 'string', 'max:120'],
            'product_url' => ['required', 'url'],
            'primary_image' => ['nullable', 'string', 'max:500'],
            'current_price' => ['required', 'numeric', 'min:1'],
            'original_price' => ['nullable', 'numeric', 'min:1'],
            'description' => ['nullable', 'string'],
            'tracking_enabled' => ['boolean'],
        ]);

        $original = (float) ($data['original_price'] ?? $data['current_price']);
        $current = (float) $data['current_price'];
        $discount = $original > 0 ? (int) max(0, round((($original - $current) / $original) * 100)) : 0;

        $product = Product::create(array_merge($data, [
            'external_id' => 'ADM-'.strtoupper(Str::random(8)),
            'slug' => Str::slug($data['title']).'-'.strtolower(Str::random(5)),
            'lowest_price' => $current,
            'highest_price' => $original,
            'average_price' => $current,
            'discount_percentage' => $discount,
            'data_source' => 'admin_manual',
            'last_checked_at' => now(),
        ]));

        ProductPrice::create([
            'product_id' => $product->id,
            'price' => $current,
            'original_price' => $original,
            'discount_percentage' => $discount,
            'in_stock' => true,
            'source' => 'admin_manual',
            'recorded_at' => now(),
        ]);

        $this->logAudit($request, 'product.create', 'Product', $product->id);

        return response()->json(['success' => true, 'data' => $product->load(['store', 'category'])], 201);
    }

    public function updateProduct(Request $request, int $id): JsonResponse
    {
        $product = Product::findOrFail($id);
        $data = $request->validate([
            'title' => ['sometimes', 'string', 'max:255'],
            'brand' => ['nullable', 'string', 'max:120'],
            'store_id' => ['sometimes', 'exists:stores,id'],
            'category_id' => ['nullable', 'exists:categories,id'],
            'product_url' => ['sometimes', 'url'],
            'primary_image' => ['nullable', 'string', 'max:500'],
            'current_price' => ['sometimes', 'numeric', 'min:1'],
            'original_price' => ['nullable', 'numeric', 'min:1'],
            'tracking_enabled' => ['sometimes', 'boolean'],
            'is_featured' => ['sometimes', 'boolean'],
            'in_stock' => ['sometimes', 'boolean'],
        ]);

        $oldPrice = (float) $product->current_price;
        $product->update($data);

        if (isset($data['current_price']) && (float) $data['current_price'] !== $oldPrice) {
            ProductPrice::create([
                'product_id' => $product->id,
                'price' => $product->current_price,
                'original_price' => $product->original_price,
                'discount_percentage' => $product->discount_percentage,
                'in_stock' => $product->in_stock,
                'source' => 'admin_update',
                'recorded_at' => now(),
            ]);
            $this->trackingService->recalculateStats($product);
        }

        $this->logAudit($request, 'product.update', 'Product', $product->id);

        return response()->json(['success' => true, 'data' => $product->fresh(['store', 'category'])]);
    }

    public function destroyProduct(Request $request, int $id): JsonResponse
    {
        $product = Product::findOrFail($id);
        $product->delete();
        $this->logAudit($request, 'product.delete', 'Product', $id);

        return response()->json(['success' => true, 'message' => 'Product deleted.']);
    }

    public function triggerPriceChecks(Request $request): JsonResponse
    {
        CheckTrackedProductsJob::dispatchSync(20);
        $this->logAudit($request, 'prices.manual_check', 'System', null);

        return response()->json(['success' => true, 'message' => 'Scheduled price refresh completed.']);
    }

    public function priceMonitoring(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => [
                'recent_prices' => ProductPrice::with('product.store')->latest('recorded_at')->limit(30)->get(),
                'failed_logs' => ApiLog::with(['integration', 'product'])->where('success', false)->latest()->limit(20)->get(),
                'integrations' => RetailerIntegration::with('store')->get(),
            ],
        ]);
    }

    // --- DEALS ---
    public function deals(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => Deal::with(['product', 'store', 'categories'])->latest()->paginate(20),
        ]);
    }

    public function storeDeal(Request $request): JsonResponse
    {
        $data = $request->validate([
            'product_id' => ['required', 'exists:products,id'],
            'title' => ['required', 'string', 'max:200'],
            'deal_price' => ['required', 'numeric', 'min:1'],
            'original_price' => ['required', 'numeric', 'min:1'],
            'deal_type' => ['required', 'in:lowest_ever,trending,todays_best,price_drop'],
            'badge_text' => ['nullable', 'string', 'max:60'],
            'status' => ['in:pending,approved,rejected,expired'],
            'is_featured' => ['boolean'],
            'expires_at' => ['nullable', 'date'],
        ]);

        $product = Product::findOrFail($data['product_id']);
        $discount = $data['original_price'] > 0
            ? (int) max(0, round((($data['original_price'] - $data['deal_price']) / $data['original_price']) * 100))
            : 0;

        $deal = Deal::create(array_merge($data, [
            'store_id' => $product->store_id,
            'slug' => Str::slug($data['title']).'-'.strtolower(Str::random(5)),
            'discount_percentage' => $discount,
            'deal_url' => $product->affiliate_url ?: $product->product_url,
            'status' => $data['status'] ?? 'approved',
        ]));

        if ($product->category_id) {
            $deal->categories()->sync([$product->category_id]);
        }

        $this->logAudit($request, 'deal.create', 'Deal', $deal->id);

        return response()->json(['success' => true, 'data' => $deal->load(['product', 'store'])], 201);
    }

    public function updateDeal(Request $request, int $id): JsonResponse
    {
        $deal = Deal::findOrFail($id);
        $data = $request->validate([
            'title' => ['sometimes', 'string', 'max:200'],
            'deal_price' => ['sometimes', 'numeric', 'min:1'],
            'original_price' => ['sometimes', 'numeric', 'min:1'],
            'deal_type' => ['sometimes', 'in:lowest_ever,trending,todays_best,price_drop'],
            'status' => ['sometimes', 'in:pending,approved,rejected,expired'],
            'is_featured' => ['sometimes', 'boolean'],
            'expires_at' => ['nullable', 'date'],
        ]);

        $deal->update($data);
        $this->logAudit($request, 'deal.update', 'Deal', $deal->id);

        return response()->json(['success' => true, 'data' => $deal->fresh(['product', 'store'])]);
    }

    public function destroyDeal(Request $request, int $id): JsonResponse
    {
        Deal::findOrFail($id)->delete();
        $this->logAudit($request, 'deal.delete', 'Deal', $id);

        return response()->json(['success' => true]);
    }

    // --- COUPONS ---
    public function coupons(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => Coupon::with('store')->latest()->paginate(20),
        ]);
    }

    public function storeCoupon(Request $request): JsonResponse
    {
        $data = $request->validate([
            'store_id' => ['required', 'exists:stores,id'],
            'title' => ['required', 'string', 'max:180'],
            'code' => ['required', 'string', 'max:60'],
            'description' => ['nullable', 'string'],
            'discount_type' => ['required', 'in:percentage,fixed'],
            'discount_value' => ['required', 'numeric', 'min:1'],
            'min_order_amount' => ['nullable', 'numeric', 'min:0'],
            'max_discount' => ['nullable', 'numeric', 'min:0'],
            'terms' => ['nullable', 'string'],
            'expires_at' => ['nullable', 'date'],
            'is_active' => ['boolean'],
            'is_featured' => ['boolean'],
        ]);

        $coupon = Coupon::create(array_merge($data, [
            'code' => strtoupper(trim($data['code'])),
            'is_verified' => false,
            'verification_status' => 'pending',
        ]));

        $this->logAudit($request, 'coupon.create', 'Coupon', $coupon->id);

        return response()->json(['success' => true, 'data' => $coupon->load('store')], 201);
    }

    public function updateCoupon(Request $request, int $id): JsonResponse
    {
        $coupon = Coupon::findOrFail($id);
        $data = $request->validate([
            'title' => ['sometimes', 'string', 'max:180'],
            'code' => ['sometimes', 'string', 'max:60'],
            'discount_type' => ['sometimes', 'in:percentage,fixed'],
            'discount_value' => ['sometimes', 'numeric', 'min:1'],
            'min_order_amount' => ['nullable', 'numeric', 'min:0'],
            'max_discount' => ['nullable', 'numeric', 'min:0'],
            'terms' => ['nullable', 'string'],
            'expires_at' => ['nullable', 'date'],
            'is_active' => ['sometimes', 'boolean'],
            'is_featured' => ['sometimes', 'boolean'],
        ]);

        $coupon->update($data);
        $this->logAudit($request, 'coupon.update', 'Coupon', $coupon->id);

        return response()->json(['success' => true, 'data' => $coupon->fresh('store')]);
    }

    public function verifyCoupon(Request $request, int $id): JsonResponse
    {
        $coupon = Coupon::findOrFail($id);
        $valid = (bool) $request->input('is_valid', true);
        $updated = $this->couponService->verify($coupon, $valid);
        $this->logAudit($request, 'coupon.verify', 'Coupon', $coupon->id, ['valid' => $valid]);

        return response()->json(['success' => true, 'data' => $updated]);
    }

    public function destroyCoupon(Request $request, int $id): JsonResponse
    {
        Coupon::findOrFail($id)->delete();
        $this->logAudit($request, 'coupon.delete', 'Coupon', $id);

        return response()->json(['success' => true]);
    }

    // --- STORES & INTEGRATIONS ---
    public function stores(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => Store::with('integration')->withCount(['products', 'deals', 'coupons'])->orderBy('sort_order')->get(),
        ]);
    }

    public function storeStore(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'domain' => ['required', 'string', 'max:180', 'unique:stores,domain'],
            'website_url' => ['required', 'url'],
            'affiliate_base_url' => ['nullable', 'url'],
            'affiliate_tag' => ['nullable', 'string', 'max:120'],
            'accent_color' => ['nullable', 'string', 'max:20'],
            'description' => ['nullable', 'string'],
            'is_active' => ['boolean'],
        ]);

        $store = Store::create(array_merge($data, [
            'slug' => Str::slug($data['name']),
        ]));

        RetailerIntegration::create([
            'store_id' => $store->id,
            'name' => $store->name.' Adapter',
            'adapter_key' => Str::slug($store->name, '_').'_v1',
            'mode' => 'demo_adapter',
            'is_enabled' => true,
            'last_status' => 'demo_ready',
        ]);

        $this->logAudit($request, 'store.create', 'Store', $store->id);

        return response()->json(['success' => true, 'data' => $store->load('integration')], 201);
    }

    public function updateStore(Request $request, int $id): JsonResponse
    {
        $store = Store::findOrFail($id);
        $data = $request->validate([
            'name' => ['sometimes', 'string', 'max:120'],
            'website_url' => ['sometimes', 'url'],
            'affiliate_base_url' => ['nullable', 'url'],
            'affiliate_tag' => ['nullable', 'string', 'max:120'],
            'is_active' => ['sometimes', 'boolean'],
            'is_featured' => ['sometimes', 'boolean'],
            'integration_mode' => ['sometimes', 'in:demo_adapter,live_api'],
            'api_endpoint' => ['nullable', 'url'],
            'api_key' => ['nullable', 'string'],
        ]);

        $store->update(collect($data)->except(['integration_mode', 'api_endpoint', 'api_key'])->toArray());

        if ($store->integration && (isset($data['integration_mode']) || isset($data['api_endpoint']) || isset($data['api_key']))) {
            $creds = $store->integration->credentials_encrypted ?? [];
            if (! empty($data['api_key'])) {
                $creds['api_key'] = $data['api_key'];
            }
            $store->integration->update([
                'mode' => $data['integration_mode'] ?? $store->integration->mode,
                'api_endpoint' => $data['api_endpoint'] ?? $store->integration->api_endpoint,
                'credentials_encrypted' => $creds,
            ]);
        }

        $this->logAudit($request, 'store.update', 'Store', $store->id);

        return response()->json(['success' => true, 'data' => $store->fresh('integration')]);
    }

    // --- USERS & ROLES ---
    public function users(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => User::with('role')->withCount(['priceAlerts', 'wishlistItems'])->latest()->paginate(20),
            'roles' => Role::all(),
        ]);
    }

    public function updateUser(Request $request, int $id): JsonResponse
    {
        $user = User::findOrFail($id);
        $data = $request->validate([
            'status' => ['sometimes', 'in:active,blocked'],
            'role_id' => ['sometimes', 'exists:roles,id'],
        ]);

        $user->update($data);
        $this->logAudit($request, 'user.update', 'User', $user->id, $data);

        return response()->json(['success' => true, 'data' => $user->fresh('role')]);
    }

    // --- ALERTS ---
    public function alerts(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => [
                'alerts' => PriceAlert::with(['user', 'product.store'])->latest()->paginate(20),
                'logs' => PriceAlertLog::with(['user', 'product'])->latest()->limit(30)->get(),
            ],
        ]);
    }

    public function retryAlertLog(Request $request, int $id): JsonResponse
    {
        $log = PriceAlertLog::findOrFail($id);
        DispatchPriceAlertNotificationJob::dispatchSync($log->id);
        $this->logAudit($request, 'alert.retry', 'PriceAlertLog', $log->id);

        return response()->json(['success' => true, 'message' => 'Notification retried.', 'data' => $log->fresh()]);
    }

    // --- REVIEWS, BANNERS, SETTINGS ---
    public function settings(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => [
                'settings' => SiteSetting::all(),
                'banners' => Banner::orderBy('sort_order')->get(),
                'reviews' => Review::with('product')->latest()->limit(30)->get(),
                'categories' => Category::orderBy('sort_order')->get(),
                'audit_logs' => AuditLog::with('user')->latest()->limit(30)->get(),
            ],
        ]);
    }

    public function updateSettings(Request $request): JsonResponse
    {
        $data = $request->validate([
            'settings' => ['required', 'array'],
            'settings.*.key' => ['required', 'string'],
            'settings.*.value' => ['nullable'],
            'settings.*.group' => ['nullable', 'string'],
        ]);

        foreach ($data['settings'] as $item) {
            SiteSetting::updateOrCreate(
                ['key' => $item['key']],
                [
                    'value' => is_array($item['value']) ? json_encode($item['value']) : (string) ($item['value'] ?? ''),
                    'group' => $item['group'] ?? 'general',
                ]
            );
        }

        $this->logAudit($request, 'settings.update', 'SiteSetting', null);

        return response()->json(['success' => true, 'message' => 'Settings saved.', 'data' => SiteSetting::all()]);
    }

    public function updateReviewStatus(Request $request, int $id): JsonResponse
    {
        $review = Review::findOrFail($id);
        $data = $request->validate([
            'status' => ['required', 'in:pending,approved,rejected'],
            'is_featured' => ['sometimes', 'boolean'],
        ]);
        $review->update($data);

        return response()->json(['success' => true, 'data' => $review]);
    }

    public function upsertBanner(Request $request): JsonResponse
    {
        $data = $request->validate([
            'id' => ['nullable', 'exists:banners,id'],
            'title' => ['required', 'string', 'max:180'],
            'subtitle' => ['nullable', 'string'],
            'cta_text' => ['nullable', 'string', 'max:60'],
            'cta_url' => ['nullable', 'string'],
            'placement' => ['required', 'string', 'max:60'],
            'is_active' => ['boolean'],
        ]);

        $banner = Banner::updateOrCreate(['id' => $data['id'] ?? null], $data);

        return response()->json(['success' => true, 'data' => $banner]);
    }

    private function logAudit(Request $request, string $action, ?string $entityType, ?int $entityId, array $metadata = []): void
    {
        AuditLog::create([
            'user_id' => $request->user()?->id,
            'action' => $action,
            'entity_type' => $entityType,
            'entity_id' => $entityId,
            'metadata' => $metadata,
            'ip_address' => $request->ip(),
        ]);
    }
}
