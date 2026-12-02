<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Deal extends Model
{
    use HasFactory;

    protected $fillable = [
        'product_id',
        'store_id',
        'title',
        'slug',
        'description',
        'deal_price',
        'original_price',
        'discount_percentage',
        'deal_type',
        'badge_text',
        'deal_url',
        'status',
        'is_featured',
        'starts_at',
        'expires_at',
        'views_count',
        'clicks_count',
    ];

    protected function casts(): array
    {
        return [
            'deal_price' => 'float',
            'original_price' => 'float',
            'is_featured' => 'boolean',
            'starts_at' => 'datetime',
            'expires_at' => 'datetime',
        ];
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    public function store(): BelongsTo
    {
        return $this->belongsTo(Store::class);
    }

    public function categories(): BelongsToMany
    {
        return $this->belongsToMany(Category::class, 'deal_categories');
    }
}
