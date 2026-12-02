<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Coupon;
use App\Models\Product;
use App\Models\ProductPrice;
use App\Models\SearchHistory;
use App\Models\Store;
use App\Services\Comparison\PriceComparisonService;
use App\Services\PriceTracking\PriceTrackingService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use InvalidArgumentException;
use Throwable;

class ProductController extends Controller
{
    public function __construct(
        private readonly PriceTrackingService $trackingService,
        private readonly PriceComparisonService $comparisonService,
    ) {}

    public function index(Request $request): JsonResponse
    {
        $query = Product::query()->with(['store', 'category']);

        if ($request->filled('q')) {
            $term = trim($request->string('q'));
            $query->where(function ($q) use ($term) {
                $q->where('title', 'like', "%{$term}%")
                    ->orWhere('brand', 'like', "%{$term}%")
                    ->orWhere('model_number', 'like', "%{$term}%");
            });

            SearchHistory::create([
                'user_id' => $request->user('sanctum')?->id,
                'query' => $term,
                'search_type' => 'keyword',
                'results_count' => 0,
                'ip_address' => $request->ip(),
            ]);
        }

        if ($request->filled('store')) {
            $storeIds = Store::whereIn('slug', explode(',', $request->string('store')))->pluck('id');
            $query->whereIn('store_id', $storeIds);
        }

        if ($request->filled('category')) {
            $slug = $request->string('category');
            $query->whereHas('category', fn ($q) => $q->where('slug', $slug));
        }

        if ($request->filled('brand')) {
            $query->whereIn('brand', explode(',', $request->string('brand')));
        }

        if ($request->filled('min_price')) {
            $query->where('current_price', '>=', (float) $request->input('min_price'));
        }

        if ($request->filled('max_price')) {
            $query->where('current_price', '<=', (float) $request->input('max_price'));
        }

        if ($request->filled('min_discount')) {
            $query->where('discount_percentage', '>=', (int) $request->input('min_discount'));
        }

        match ($request->input('sort', 'popularity')) {
            'price_asc' => $query->orderBy('current_price'),
            'price_desc' => $query->orderByDesc('current_price'),
            'discount' => $query->orderByDesc('discount_percentage'),
            'newest' => $query->orderByDesc('created_at'),
            default => $query->orderByDesc('popularity_score'),
        };

        $products = $query->paginate((int) $request->input('per_page', 12));

        return response()->json([
            'success' => true,
            'data' => $products,
        ]);
    }

    public function show(string $slug): JsonResponse
    {
        $product = Product::query()
            ->with(['store', 'category', 'images', 'reviews' => fn ($q) => $q->where('status', 'approved')->latest()])
            ->where('slug', $slug)
            ->firstOrFail();

        $priceHistory = ProductPrice::query()
            ->where('product_id', $product->id)
            ->orderBy('recorded_at')
            ->get();

        $comparisons = $this->comparisonService->compareProduct($product);

        $availableCoupons = Coupon::query()
            ->with('store')
            ->where('store_id', $product->store_id)
            ->where('is_active', true)
            ->where(function ($q) {
                $q->whereNull('expires_at')->orWhere('expires_at', '>', now());
            })
            ->get();

        $similarProducts = Product::query()
            ->with(['store', 'category'])
            ->where('id', '!=', $product->id)
            ->where('category_id', $product->category_id)
            ->orderByDesc('popularity_score')
            ->limit(4)
            ->get();

        return response()->json([
            'success' => true,
            'data' => [
                'product' => $product,
                'price_history' => $priceHistory,
                'comparisons' => $comparisons,
                'available_coupons' => $availableCoupons,
                'similar_products' => $similarProducts,
            ],
        ]);
    }

    public function track(Request $request): JsonResponse
    {
        $data = $request->validate([
            'url' => ['required', 'string', 'max:2000'],
        ]);

        try {
            $result = $this->trackingService->trackUrl(
                $data['url'],
                $request->user('sanctum'),
                $request->ip()
            );

            $product = $result['product'];
            $history = ProductPrice::where('product_id', $product->id)->orderBy('recorded_at')->get();
            $comparisons = $this->comparisonService->compareProduct($product);

            return response()->json([
                'success' => true,
                'message' => $result['is_demo_data']
                    ? 'Product loaded via Demo Retailer Adapter (configure live API in Admin Integrations for live retailer sync).'
                    : 'Product tracked via authorized retailer integration.',
                'data' => [
                    'product' => $product,
                    'price_history' => $history,
                    'comparisons' => $comparisons,
                    'is_new' => $result['is_new'],
                    'is_demo_data' => $result['is_demo_data'],
                ],
            ]);
        } catch (InvalidArgumentException $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 422);
        } catch (Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => 'Unable to fetch retailer product right now: '.$e->getMessage(),
            ], 502);
        }
    }

    public function priceHistory(Request $request, int $id): JsonResponse
    {
        $product = Product::findOrFail($id);
        $range = $request->input('range', 'lifetime');

        $query = ProductPrice::query()
            ->where('product_id', $product->id)
            ->orderBy('recorded_at');

        $cutoff = match ($range) {
            '7d' => now()->subDays(7),
            '30d' => now()->subDays(30),
            '90d' => now()->subDays(90),
            '6m' => now()->subMonths(6),
            default => null,
        };

        if ($cutoff) {
            $query->where('recorded_at', '>=', $cutoff);
        }

        $records = $query->get();

        return response()->json([
            'success' => true,
            'data' => [
                'product_id' => $product->id,
                'range' => $range,
                'data_source' => $product->data_source,
                'stats' => [
                    'current_price' => (float) $product->current_price,
                    'lowest_price' => (float) ($records->min('price') ?? $product->lowest_price),
                    'highest_price' => (float) ($records->max('price') ?? $product->highest_price),
                    'average_price' => $records->count() > 0 ? round((float) $records->avg('price'), 2) : (float) $product->average_price,
                ],
                'history' => $records,
            ],
        ]);
    }
}
