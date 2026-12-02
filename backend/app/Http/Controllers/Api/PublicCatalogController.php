<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AffiliateClick;
use App\Models\Banner;
use App\Models\Category;
use App\Models\ContactMessage;
use App\Models\Coupon;
use App\Models\Deal;
use App\Models\NewsletterSubscriber;
use App\Models\Product;
use App\Models\Review;
use App\Models\SiteSetting;
use App\Models\Store;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class PublicCatalogController extends Controller
{
    public function home(): JsonResponse
    {
        $categories = Category::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->withCount('products')
            ->get();

        $stores = Store::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->withCount(['products', 'deals', 'coupons' => fn ($q) => $q->where('is_active', true)])
            ->get();

        $lowestEverDeals = Deal::query()
            ->with(['product.store', 'store', 'categories'])
            ->where('status', 'approved')
            ->where('deal_type', 'lowest_ever')
            ->orderByDesc('is_featured')
            ->orderByDesc('discount_percentage')
            ->limit(10)
            ->get();

        $popularDeals = Deal::query()
            ->with(['product.store', 'store'])
            ->where('status', 'approved')
            ->orderByDesc('views_count')
            ->limit(8)
            ->get();

        $recentPriceDrops = Product::query()
            ->with(['store', 'category'])
            ->whereNotNull('last_price_drop_at')
            ->orderByDesc('last_price_drop_at')
            ->limit(8)
            ->get();

        $verifiedCoupons = Coupon::query()
            ->with('store')
            ->where('is_active', true)
            ->where('is_verified', true)
            ->orderByDesc('is_featured')
            ->limit(6)
            ->get();

        $testimonials = Review::query()
            ->whereNull('product_id')
            ->where('status', 'approved')
            ->orderByDesc('is_featured')
            ->limit(6)
            ->get();

        $banner = Banner::query()
            ->where('placement', 'why_choose_banner')
            ->where('is_active', true)
            ->first();

        return response()->json([
            'success' => true,
            'data' => [
                'categories' => $categories,
                'stores' => $stores,
                'lowest_ever_deals' => $lowestEverDeals,
                'popular_deals' => $popularDeals,
                'recent_price_drops' => $recentPriceDrops,
                'verified_coupons' => $verifiedCoupons,
                'testimonials' => $testimonials,
                'banner' => $banner,
                'seo' => [
                    'title' => SiteSetting::getValue('meta_title', 'SmartShop'),
                    'description' => SiteSetting::getValue('meta_description', ''),
                    'affiliate_disclosure' => SiteSetting::getValue('affiliate_disclosure', ''),
                ],
            ],
        ]);
    }

    public function stores(): JsonResponse
    {
        $stores = Store::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->withCount([
                'products',
                'deals' => fn ($q) => $q->where('status', 'approved'),
                'coupons' => fn ($q) => $q->where('is_active', true),
            ])
            ->get();

        return response()->json(['success' => true, 'data' => $stores]);
    }

    public function storeShow(string $slug): JsonResponse
    {
        $store = Store::query()
            ->where('slug', $slug)
            ->where('is_active', true)
            ->with('integration:id,store_id,mode,last_status,last_sync_at')
            ->firstOrFail();

        $products = Product::query()
            ->with(['store', 'category'])
            ->where('store_id', $store->id)
            ->orderByDesc('popularity_score')
            ->limit(12)
            ->get();

        $coupons = Coupon::query()
            ->with('store')
            ->where('store_id', $store->id)
            ->where('is_active', true)
            ->get();

        $deals = Deal::query()
            ->with(['product', 'store'])
            ->where('store_id', $store->id)
            ->where('status', 'approved')
            ->limit(12)
            ->get();

        return response()->json([
            'success' => true,
            'data' => compact('store', 'products', 'coupons', 'deals'),
        ]);
    }

    public function categories(): JsonResponse
    {
        $categories = Category::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->withCount('products')
            ->get();

        return response()->json(['success' => true, 'data' => $categories]);
    }

    public function categoryShow(Request $request, string $slug): JsonResponse
    {
        $category = Category::query()->where('slug', $slug)->where('is_active', true)->firstOrFail();

        $query = Product::query()
            ->with(['store', 'category'])
            ->where('category_id', $category->id);

        if ($request->filled('store')) {
            $storeIds = Store::whereIn('slug', explode(',', $request->string('store')))->pluck('id');
            $query->whereIn('store_id', $storeIds);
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
            default => $query->orderByDesc('popularity_score'),
        };

        $brands = Product::where('category_id', $category->id)
            ->whereNotNull('brand')
            ->distinct()
            ->pluck('brand');

        return response()->json([
            'success' => true,
            'data' => [
                'category' => $category,
                'brands' => $brands,
                'products' => $query->paginate((int) $request->input('per_page', 12)),
            ],
        ]);
    }

    public function submitContact(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:160'],
            'subject' => ['required', 'string', 'max:200'],
            'message' => ['required', 'string', 'min:10', 'max:4000'],
        ]);

        $msg = ContactMessage::create($data);

        return response()->json([
            'success' => true,
            'message' => 'Thank you for reaching out! Our team will respond within 24 hours.',
            'data' => $msg,
        ], 201);
    }

    public function subscribeNewsletter(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email' => ['required', 'email', 'max:160'],
        ]);

        $subscriber = NewsletterSubscriber::updateOrCreate(
            ['email' => strtolower($data['email'])],
            ['is_active' => true, 'subscribed_at' => now()]
        );

        return response()->json([
            'success' => true,
            'message' => 'Subscribed to SmartShop price drops and verified deals!',
            'data' => $subscriber,
        ]);
    }

    public function trackClick(Request $request): JsonResponse
    {
        $data = $request->validate([
            'store_id' => ['nullable', 'exists:stores,id'],
            'product_id' => ['nullable', 'exists:products,id'],
            'deal_id' => ['nullable', 'exists:deals,id'],
            'coupon_id' => ['nullable', 'exists:coupons,id'],
            'destination_url' => ['required', 'url', 'max:2000'],
        ]);

        AffiliateClick::create([
            'user_id' => $request->user('sanctum')?->id,
            'store_id' => $data['store_id'] ?? null,
            'product_id' => $data['product_id'] ?? null,
            'deal_id' => $data['deal_id'] ?? null,
            'coupon_id' => $data['coupon_id'] ?? null,
            'destination_url' => $data['destination_url'],
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
            'referrer' => $request->headers->get('referer'),
            'clicked_at' => now(),
        ]);

        if (! empty($data['deal_id'])) {
            Deal::where('id', $data['deal_id'])->increment('clicks_count');
        }

        return response()->json(['success' => true]);
    }

    public function sitemap(): Response
    {
        $base = rtrim(config('app.frontend_url', 'http://localhost:5173'), '/');
        $urls = [
            $base.'/',
            $base.'/deals',
            $base.'/coupons',
            $base.'/price-drops',
            $base.'/price-tracker',
            $base.'/stores',
            $base.'/features',
            $base.'/faq',
            $base.'/about',
            $base.'/contact',
        ];

        Product::query()->select('slug', 'updated_at')->chunk(200, function ($products) use (&$urls, $base) {
            foreach ($products as $p) {
                $urls[] = $base.'/product/'.$p->slug;
            }
        });

        Category::where('is_active', true)->pluck('slug')->each(function ($slug) use (&$urls, $base) {
            $urls[] = $base.'/category/'.$slug;
        });

        $xml = view('sitemap', ['urls' => $urls])->render();

        return response($xml, 200)->header('Content-Type', 'application/xml');
    }
}
