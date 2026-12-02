<?php

namespace App\Services\PriceTracking;

use App\Models\Store;
use App\Services\PriceTracking\Adapters\AjioDemoAdapter;
use App\Services\PriceTracking\Adapters\AmazonDemoAdapter;
use App\Services\PriceTracking\Adapters\FlipkartDemoAdapter;
use App\Services\PriceTracking\Adapters\MyntraDemoAdapter;
use App\Services\PriceTracking\Adapters\TataCliqDemoAdapter;
use InvalidArgumentException;

class RetailerAdapterResolver
{
    /** @var RetailerAdapterInterface[] */
    private array $adapters;

    public function __construct()
    {
        $this->adapters = [
            new AmazonDemoAdapter(),
            new FlipkartDemoAdapter(),
            new MyntraDemoAdapter(),
            new AjioDemoAdapter(),
            new TataCliqDemoAdapter(),
        ];
    }

    public function resolveForHost(string $host): array
    {
        $cleanHost = strtolower(preg_replace('/^www\./', '', $host));

        $stores = Store::query()->where('is_active', true)->get();
        foreach ($stores as $store) {
            if ($store->adapter_class && class_exists($store->adapter_class)) {
                $adapter = app($store->adapter_class);
                if ($adapter instanceof RetailerAdapterInterface && $adapter->supportsHost($cleanHost)) {
                    return [$store, $adapter];
                }
            }

            if ($cleanHost === $store->domain || str_ends_with($cleanHost, '.'.$store->domain)) {
                foreach ($this->adapters as $adapter) {
                    if ($adapter->supportsHost($cleanHost)) {
                        return [$store, $adapter];
                    }
                }
            }
        }

        throw new InvalidArgumentException("Unsupported retailer domain '{$cleanHost}'. Currently supported: Amazon, Flipkart, Myntra, Ajio, Tata CLiQ.");
    }
}
