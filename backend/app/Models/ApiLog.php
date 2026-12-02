<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ApiLog extends Model
{
    protected $fillable = [
        'retailer_integration_id',
        'product_id',
        'endpoint',
        'method',
        'status_code',
        'response_time_ms',
        'success',
        'error_message',
        'payload_summary',
    ];

    protected function casts(): array
    {
        return [
            'success' => 'boolean',
            'payload_summary' => 'array',
        ];
    }

    public function integration(): BelongsTo
    {
        return $this->belongsTo(RetailerIntegration::class, 'retailer_integration_id');
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }
}
