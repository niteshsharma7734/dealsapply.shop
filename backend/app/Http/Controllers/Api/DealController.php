<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Deal;
use App\Models\Product;
use App\Models\ProductPrice;
use App\Models\Store;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DealController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Deal::query()
            ->with(['product.store', 'store', 'categories'])
            ->where('status', 'approved');

        if ($request->filled('type')) {
            $query->where('deal_type', $request->string('type'));
        }

        if ($request->filled('store')) {
            $storeIds = Store::whereIn('slug', explode(',', $request->string('store')))->pluck('id');
            $query->whereIn('store_id', $storeIds);
        }

        if ($request->filled('category')) {
            $slug = $request->string('category');
            $query->whereHas('categories', fn ($q) => $q->where('slug', $slug));
        }

        if ($request->filled('min_discount')) {
            $query->where('discount_percentage', '>=', (int) $request->input('min_discount'));
        }

        if ($request->filled('min_price')) {
            $query->where('deal_price', '>=', (float) $request->input('min_price'));
        }

        if ($request->filled('max_price')) {
            $query->where('deal_price', '<=', (float) $request->input('max_price'));
        }

        if ($request->filled('q')) {
            $term = trim($request->string('q'));
            $query->where('title', 'like', "%{$term}%");
        }

        match ($request->input('sort', 'popularity')) {
            'discount' => $query->orderByDesc('discount_percentage'),
            'price_asc' => $query->orderBy('deal_price'),
            'price_desc' => $query->orderByDesc('deal_price'),
            default => $query->orderByDesc('is_featured')->orderByDesc('views_count'),
        };

        return response()->json([
            'success' => true,
            'data' => $query->paginate((int) $request->input('per_page', 12)),
        ]);
    }

    public function trending(): JsonResponse
    {
        $deals = Deal::query()
            ->with(['product.store', 'store', 'categories'])
            ->where('status', 'approved')
            ->orderByDesc('views_count')
            ->limit(12)
            ->get();

        return response()->json(['success' => true, 'data' => $deals]);
    }

    public function recentDrops(Request $request): JsonResponse
    {
        $query = Product::query()
            ->with(['store', 'category'])
            ->whereNotNull('last_price_drop_at')
            ->orderByDesc('last_price_drop_at');

        if ($request->filled('store')) {
            $storeIds = Store::whereIn('slug', explode(',', $request->string('store')))->pluck('id');
            $query->whereIn('store_id', $storeIds);
        }

        $products = $query->paginate((int) $request->input('per_page', 12));

        $products->getCollection()->transform(function (Product $product) {
            $recentPoints = ProductPrice::query()
                ->where('product_id', $product->id)
                ->orderByDesc('recorded_at')
                ->limit(10)
                ->get()
                ->reverse()
                ->values();

            $previousPrice = $recentPoints->count() >= 2
                ? (float) $recentPoints[$recentPoints->count() - 2]->price
                : (float) ($product->original_price ?: $product->current_price);

            $dropPct = $previousPrice > 0 && $previousPrice > $product->current_price
                ? round((($previousPrice - $product->current_price) / $previousPrice) * 100, 1)
                : (float) $product->discount_percentage;

            $product->setAttribute('previous_price', $previousPrice);
            $product->setAttribute('drop_percentage', $dropPct);
            $product->setAttribute('sparkline', $recentPoints);

            return $product;
        });

        return response()->json(['success' => true, 'data' => $products]);
    }
}
