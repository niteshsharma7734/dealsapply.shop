<?php

namespace App\Services\PriceTracking;

use App\Models\ApiLog;
use App\Models\Category;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\ProductPrice;
use App\Models\SearchHistory;
use App\Models\User;
use App\Services\Alerts\PriceAlertEvaluatorService;
use App\Services\Security\UrlSafetyValidator;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Throwable;

class PriceTrackingService
{
    public function __construct(
        private readonly UrlSafetyValidator $urlValidator,
        private readonly RetailerAdapterResolver $adapterResolver,
        private readonly PriceAlertEvaluatorService $alertEvaluator,
    ) {}

    public function trackUrl(string $rawUrl, ?User $user = null, ?string $ipAddress = null): array
    {
        $validated = $this->urlValidator->validateProductUrl($rawUrl);
        [$store, $adapter] = $this->adapterResolver->resolveForHost($validated['host']);

        $integration = $store->integration;
        $startedAt = microtime(true);

        try {
            $payload = $adapter->fetchProductData($validated['url'], $store, $integration);
            $elapsedMs = (int) round((microtime(true) - $startedAt) * 1000);

            $result = DB::transaction(function () use ($store, $validated, $payload, $integration, $elapsedMs, $user, $ipAddress) {
                $existing = Product::query()
                    ->where('store_id', $store->id)
                    ->where('external_id', $payload->externalId)
                    ->first();

                $previousPrice = $existing ? (float) $existing->current_price : null;
                $defaultCategoryId = $existing?->category_id ?? Category::query()->value('id');

                $discountPct = $payload->originalPrice > 0
                    ? (int) max(0, round((($payload->originalPrice - $payload->currentPrice) / $payload->originalPrice) * 100))
                    : 0;

                $affiliateUrl = $validated['url'];
                if ($store->affiliate_tag && ! str_contains($affiliateUrl, 'tag=')) {
                    $separator = str_contains($affiliateUrl, '?') ? '&' : '?';
                    $affiliateUrl .= $separator.'tag='.urlencode($store->affiliate_tag);
                }

                $product = Product::updateOrCreate(
                    [
                        'store_id' => $store->id,
                        'external_id' => $payload->externalId,
                    ],
                    [
                        'category_id' => $defaultCategoryId,
                        'slug' => $existing?->slug ?? Str::slug($payload->title).'-'.strtolower(Str::random(5)),
                        'title' => $payload->title,
                        'brand' => $payload->brand,
                        'model_number' => $payload->modelNumber,
                        'sku' => $payload->sku,
                        'match_key' => $payload->matchKey ?? Str::slug($payload->title),
                        'product_url' => $validated['url'],
                        'affiliate_url' => $affiliateUrl,
                        'primary_image' => $payload->primaryImage,
                        'description' => $payload->description,
                        'specifications' => $payload->specifications,
                        'current_price' => $payload->currentPrice,
                        'original_price' => $payload->originalPrice,
                        'discount_percentage' => $discountPct,
                        'in_stock' => $payload->inStock,
                        'availability_text' => $payload->availabilityText,
                        'shipping_info' => $payload->shippingInfo,
                        'tracking_enabled' => true,
                        'data_source' => $payload->source,
                        'last_checked_at' => now(),
                        'last_price_drop_at' => ($previousPrice !== null && $payload->currentPrice < $previousPrice)
                            ? now()
                            : ($existing?->last_price_drop_at),
                    ]
                );

                if ($payload->primaryImage) {
                    ProductImage::firstOrCreate(
                        ['product_id' => $product->id, 'is_primary' => true],
                        [
                            'image_url' => $payload->primaryImage,
                            'webp_url' => $payload->primaryImage,
                            'alt_text' => $product->title,
                            'sort_order' => 0,
                        ]
                    );
                }

                $latestRecorded = ProductPrice::where('product_id', $product->id)
                    ->orderByDesc('recorded_at')
                    ->first();

                // Record real observation only if first tracking or price/availability changed
                if (! $latestRecorded || (float) $latestRecorded->price !== (float) $payload->currentPrice || (bool) $latestRecorded->in_stock !== $payload->inStock) {
                    ProductPrice::create([
                        'product_id' => $product->id,
                        'price' => $payload->currentPrice,
                        'original_price' => $payload->originalPrice,
                        'discount_percentage' => $discountPct,
                        'in_stock' => $payload->inStock,
                        'source' => $payload->source,
                        'recorded_at' => now(),
                    ]);
                }

                $this->recalculateStats($product);

                ApiLog::create([
                    'retailer_integration_id' => $integration?->id,
                    'product_id' => $product->id,
                    'endpoint' => $validated['url'],
                    'method' => 'FETCH',
                    'status_code' => 200,
                    'response_time_ms' => $elapsedMs,
                    'success' => true,
                    'payload_summary' => [
                        'source' => $payload->source,
                        'price' => $payload->currentPrice,
                        'is_demo_data' => $payload->isDemoData,
                    ],
                ]);

                if ($integration) {
                    $integration->forceFill([
                        'last_sync_at' => now(),
                        'last_status' => $payload->isDemoData ? 'demo_ready' : 'ok',
                        'last_error' => null,
                    ])->save();
                }

                SearchHistory::create([
                    'user_id' => $user?->id,
                    'query' => $validated['url'],
                    'search_type' => 'url',
                    'results_count' => 1,
                    'ip_address' => $ipAddress,
                ]);

                return [
                    'product' => $product->fresh(['store', 'category', 'images']),
                    'is_new' => $existing === null,
                    'is_demo_data' => $payload->isDemoData,
                    'previous_price' => $previousPrice,
                ];
            });

            $this->alertEvaluator->evaluateProduct($result['product'], $result['previous_price']);

            return $result;
        } catch (Throwable $e) {
            $elapsedMs = (int) round((microtime(true) - $startedAt) * 1000);

            ApiLog::create([
                'retailer_integration_id' => $integration?->id,
                'endpoint' => $validated['url'],
                'method' => 'FETCH',
                'status_code' => 502,
                'response_time_ms' => $elapsedMs,
                'success' => false,
                'error_message' => $e->getMessage(),
            ]);

            if ($integration) {
                $integration->forceFill([
                    'last_sync_at' => now(),
                    'last_status' => 'error',
                    'last_error' => $e->getMessage(),
                ])->save();
            }

            throw $e;
        }
    }

    public function refreshProduct(Product $product): bool
    {
        try {
            $this->trackUrl($product->product_url);

            return true;
        } catch (Throwable $e) {
            $product->forceFill([
                'in_stock' => false,
                'availability_text' => 'Check failed: '.Str::limit($e->getMessage(), 80),
                'last_checked_at' => now(),
            ])->save();

            return false;
        }
    }

    public function recalculateStats(Product $product): void
    {
        $stats = ProductPrice::query()
            ->where('product_id', $product->id)
            ->selectRaw('MIN(price) as min_price, MAX(price) as max_price, AVG(price) as avg_price')
            ->first();

        $lowest = $stats?->min_price !== null ? (float) $stats->min_price : (float) $product->current_price;
        $highest = $stats?->max_price !== null ? (float) $stats->max_price : (float) ($product->original_price ?: $product->current_price);
        $highest = max($highest, (float) ($product->original_price ?: 0));
        $avg = $stats?->avg_price !== null ? round((float) $stats->avg_price, 2) : (float) $product->current_price;

        $product->forceFill([
            'lowest_price' => $lowest,
            'highest_price' => $highest,
            'average_price' => $avg,
        ])->save();
    }
}
