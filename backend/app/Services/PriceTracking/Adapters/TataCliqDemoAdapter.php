<?php

namespace App\Services\PriceTracking\Adapters;

class TataCliqDemoAdapter extends BaseDemoAdapter
{
    protected function supportedDomains(): array
    {
        return ['tatacliq.com'];
    }

    protected function defaultImage(): string
    {
        return '/assets/products/smartwatch.svg';
    }
}
