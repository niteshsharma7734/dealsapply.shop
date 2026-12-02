<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Coupon;
use App\Models\Store;
use App\Services\Coupons\CouponService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CouponController extends Controller
{
    public function __construct(private readonly CouponService $couponService) {}

    public function index(Request $request): JsonResponse
    {
        $query = Coupon::query()
            ->with('store')
            ->where('is_active', true)
            ->where(function ($q) {
                $q->whereNull('expires_at')->orWhere('expires_at', '>', now());
            });

        if ($request->boolean('verified_only')) {
            $query->where('is_verified', true);
        }

        if ($request->filled('store')) {
            $storeIds = Store::whereIn('slug', explode(',', $request->string('store')))->pluck('id');
            $query->whereIn('store_id', $storeIds);
        }

        if ($request->filled('q')) {
            $term = trim($request->string('q'));
            $query->where(function ($q) use ($term) {
                $q->where('title', 'like', "%{$term}%")
                    ->orWhere('code', 'like', "%{$term}%")
                    ->orWhere('description', 'like', "%{$term}%");
            });
        }

        $coupons = $query->orderByDesc('is_verified')
            ->orderByDesc('is_featured')
            ->paginate((int) $request->input('per_page', 12));

        return response()->json(['success' => true, 'data' => $coupons]);
    }

    public function byStore(int $storeId): JsonResponse
    {
        $store = Store::findOrFail($storeId);
        $coupons = Coupon::query()
            ->with('store')
            ->where('store_id', $store->id)
            ->where('is_active', true)
            ->where(function ($q) {
                $q->whereNull('expires_at')->orWhere('expires_at', '>', now());
            })
            ->orderByDesc('is_verified')
            ->get();

        return response()->json([
            'success' => true,
            'data' => [
                'store' => $store,
                'coupons' => $coupons,
            ],
        ]);
    }

    public function feedback(Request $request, int $id): JsonResponse
    {
        $data = $request->validate(['worked' => ['required', 'boolean']]);
        $coupon = Coupon::findOrFail($id);

        $updated = $this->couponService->recordFeedback($coupon, (bool) $data['worked']);

        return response()->json([
            'success' => true,
            'message' => $data['worked'] ? 'Thanks! Marked coupon as working.' : 'Feedback recorded. Our team will re-verify this coupon.',
            'data' => $updated,
        ]);
    }
}
