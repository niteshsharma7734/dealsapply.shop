<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Product extends Model
{
    use HasFactory;

    protected $fillable = [
        'store_id',
        'category_id',
        'external_id',
        'slug',
        'title',
        'brand',
        'model_number',
        'sku',
        'upc_ean',
        'match_key',
        'product_url',
        'affiliate_url',
        'primary_image',
        'description',
        'specifications',
        'current_price',
        'original_price',
        'lowest_price',
        'highest_price',
        'average_price',
        'discount_percentage',
        'currency',
        'in_stock',
        'availability_text',
        'shipping_info',
        'tracking_enabled',
        'is_featured',
        'popularity_score',
        'data_source',
        'rating',
        'reviews_count',
        'last_checked_at',
        'last_price_drop_at',
    ];

    protected function casts(): array
    {
        return [
            'specifications' => 'array',
            'current_price' => 'float',
            'original_price' => 'float',
            'lowest_price' => 'float',
            'highest_price' => 'float',
            'average_price' => 'float',
            'in_stock' => 'boolean',
            'tracking_enabled' => 'boolean',
            'is_featured' => 'boolean',
            'rating' => 'float',
            'last_checked_at' => 'datetime',
            'last_price_drop_at' => 'datetime',
        ];
    }

    public function store(): BelongsTo
    {
        return $this->belongsTo(Store::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function images(): HasMany
    {
        return $this->hasMany(ProductImage::class)->orderBy('sort_order');
    }

    public function prices(): HasMany
    {
        return $this->hasMany(ProductPrice::class)->orderBy('recorded_at');
    }

    public function alerts(): HasMany
    {
        return $this->hasMany(PriceAlert::class);
    }

    public function deals(): HasMany
    {
        return $this->hasMany(Deal::class);
    }

    public function reviews(): HasMany
    {
        return $this->hasMany(Review::class);
    }

    public function isAtLowestEver(): bool
    {
        return $this->lowest_price !== null && $this->current_price <= $this->lowest_price;
    }
}
