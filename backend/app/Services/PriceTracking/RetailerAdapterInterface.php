<?php

namespace App\Services\PriceTracking;

use App\Models\RetailerIntegration;
use App\Models\Store;

interface RetailerAdapterInterface
{
    public function supportsHost(string $host): bool;

    public function extractExternalId(string $url): string;

    public function fetchProductData(string $url, Store $store, ?RetailerIntegration $integration = null): RetailerProductPayload;
}
