<?php

namespace App\Services\PriceTracking;

class RetailerProductPayload
{
    public function __construct(
        public readonly string $externalId,
        public readonly string $title,
        public readonly float $currentPrice,
        public readonly float $originalPrice,
        public readonly string $brand,
        public readonly ?string $modelNumber,
        public readonly ?string $sku,
        public readonly ?string $primaryImage,
        public readonly string $description,
        public readonly array $specifications,
        public readonly bool $inStock,
        public readonly string $availabilityText,
        public readonly string $shippingInfo,
        public readonly string $source = 'demo_adapter',
        public readonly bool $isDemoData = true,
        public readonly ?string $matchKey = null,
    ) {}
}
