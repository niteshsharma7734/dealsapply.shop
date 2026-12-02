<?php

namespace App\Jobs;

use App\Models\Product;
use App\Services\PriceTracking\PriceTrackingService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

class CheckTrackedProductsJob implements ShouldQueue
{
    use Queueable;

    public int $tries = 2;

    public function __construct(public readonly int $limit = 25) {}

    public function handle(PriceTrackingService $trackingService): void
    {
        $products = Product::query()
            ->where('tracking_enabled', true)
            ->orderBy('last_checked_at')
            ->limit($this->limit)
            ->get();

        foreach ($products as $product) {
            $trackingService->refreshProduct($product);
        }
    }
}
