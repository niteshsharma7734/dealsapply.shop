<?php

namespace Database\Factories;

use App\Models\Coupon;
use App\Models\Store;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Coupon>
 */
class CouponFactory extends Factory
{
    public function definition(): array
    {
        return [
            'store_id' => Store::factory(),
            'title' => 'Save on your next order',
            'code' => 'SMART'.strtoupper(Str::random(5)),
            'description' => fake()->sentence(),
            'discount_type' => 'percentage',
            'discount_value' => 15,
            'min_order_amount' => 999,
            'max_discount' => 500,
            'terms' => 'Valid on eligible items. Demo coupon data.',
            'is_verified' => true,
            'verification_status' => 'verified',
            'verified_at' => now(),
            'success_count' => 12,
            'failure_count' => 1,
            'starts_at' => now()->subDays(5),
            'expires_at' => now()->addDays(30),
            'is_active' => true,
            'is_featured' => true,
        ];
    }
}
