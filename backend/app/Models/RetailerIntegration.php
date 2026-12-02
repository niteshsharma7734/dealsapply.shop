<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class RetailerIntegration extends Model
{
    use HasFactory;

    protected $fillable = [
        'store_id',
        'name',
        'adapter_key',
        'mode',
        'api_endpoint',
        'credentials_encrypted',
        'rate_limit_per_minute',
        'is_enabled',
        'last_sync_at',
        'last_status',
        'last_error',
    ];

    protected $hidden = ['credentials_encrypted'];

    protected function casts(): array
    {
        return [
            'credentials_encrypted' => 'encrypted:array',
            'is_enabled' => 'boolean',
            'last_sync_at' => 'datetime',
        ];
    }

    public function store(): BelongsTo
    {
        return $this->belongsTo(Store::class);
    }

    public function apiLogs(): HasMany
    {
        return $this->hasMany(ApiLog::class);
    }
}
