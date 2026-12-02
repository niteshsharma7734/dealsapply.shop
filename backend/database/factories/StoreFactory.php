<?php

namespace Database\Factories;

use App\Models\Store;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Store>
 */
class StoreFactory extends Factory
{
    public function definition(): array
    {
        $name = fake()->unique()->company();
        $slug = Str::slug($name);

        return [
            'name' => $name,
            'slug' => $slug,
            'domain' => $slug.'.example.com',
            'website_url' => 'https://'.$slug.'.example.com',
            'accent_color' => '#4f46e5',
            'description' => fake()->sentence(),
            'is_active' => true,
            'is_featured' => false,
            'sort_order' => 0,
        ];
    }
}
