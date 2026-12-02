<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PriceAlertLog extends Model
{
    use HasFactory;

    protected $fillable = [
        'price_alert_id',
        'user_id',
        'product_id',
        'triggered_price',
        'previous_price',
        'channel',
        'status',
        'idempotency_key',
        'error_message',
        'sent_at',
    ];

    protected function casts(): array
    {
        return [
            'triggered_price' => 'float',
            'previous_price' => 'float',
            'sent_at' => 'datetime',
        ];
    }

    public function alert(): BelongsTo
    {
        return $this->belongsTo(PriceAlert::class, 'price_alert_id');
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }
}
