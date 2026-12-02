<?php

namespace Database\Factories;

use App\Models\Category;
use App\Models\Product;
use App\Models\Store;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Product>
 */
class ProductFactory extends Factory
{
    public function definition(): array
    {
        $title = ucwords(fake()->words(4, true));
        $original = fake()->numberBetween(1500, 35000);
        $discount = fake()->numberBetween(10, 65);
        $current = round($original * (1 - $discount / 100), 2);

        return [
            'store_id' => Store::factory(),
            'category_id' => Category::factory(),
            'external_id' => strtoupper(Str::random(10)),
            'slug' => Str::slug($title).'-'.Str::lower(Str::random(5)),
            'title' => $title,
            'brand' => fake()->company(),
            'model_number' => strtoupper(Str::random(6)),
            'sku' => 'SKU-'.strtoupper(Str::random(8)),
            'product_url' => 'https://example.com/dp/'.Str::random(10),
            'current_price' => $current,
            'original_price' => $original,
            'lowest_price' => round($current * 0.92, 2),
            'highest_price' => $original,
            'average_price' => round(($current + $original) / 2, 2),
            'discount_percentage' => $discount,
            'currency' => 'INR',
            'in_stock' => true,
            'availability_text' => 'In Stock',
            'shipping_info' => 'Free delivery in 2-3 days',
            'tracking_enabled' => true,
            'is_featured' => false,
            'popularity_score' => fake()->numberBetween(10, 500),
            'data_source' => 'demo_adapter',
            'rating' => fake()->randomFloat(1, 3.8, 4.9),
            'reviews_count' => fake()->numberBetween(20, 2400),
            'last_checked_at' => now(),
        ];
    }
}
