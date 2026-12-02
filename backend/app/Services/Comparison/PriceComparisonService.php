<?php

namespace App\Services\Comparison;

use App\Models\Product;
use Illuminate\Support\Collection;

class PriceComparisonService
{
    public function compareProduct(Product $product): Collection
    {
        $matches = Product::query()
            ->with('store')
            ->where(function ($query) use ($product) {
                if ($product->match_key) {
                    $query->where('match_key', $product->match_key);
                }
                if ($product->upc_ean) {
                    $query->orWhere('upc_ean', $product->upc_ean);
                }
                if ($product->model_number && $product->brand) {
                    $query->orWhere(function ($q) use ($product) {
                        $q->where('brand', $product->brand)
                            ->where('model_number', $product->model_number);
                    });
                }
            })
            ->orderBy('current_price')
            ->get();

        if ($matches->isEmpty()) {
            $matches = collect([$product->loadMissing('store')]);
        }

        $bestPrice = $matches->where('in_stock', true)->min('current_price') ?? $matches->min('current_price');

        return $matches->map(function (Product $item) use ($bestPrice) {
            return [
                'product_id' => $item->id,
                'slug' => $item->slug,
                'title' => $item->title,
                'store' => [
                    'id' => $item->store->id,
                    'name' => $item->store->name,
                    'slug' => $item->store->slug,
                    'logo_url' => $item->store->logo_url,
                    'accent_color' => $item->store->accent_color,
                ],
                'current_price' => (float) $item->current_price,
                'original_price' => (float) ($item->original_price ?: $item->current_price),
                'discount_percentage' => (int) $item->discount_percentage,
                'shipping_info' => $item->shipping_info ?? 'Standard Shipping',
                'in_stock' => (bool) $item->in_stock,
                'availability_text' => $item->availability_text,
                'product_url' => $item->affiliate_url ?: $item->product_url,
                'is_best_price' => (float) $item->current_price === (float) $bestPrice && (bool) $item->in_stock,
                'data_source' => $item->data_source,
            ];
        })->values();
    }
}
