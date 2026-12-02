<?php

namespace App\Services\PriceTracking\Adapters;

class MyntraDemoAdapter extends BaseDemoAdapter
{
    protected function supportedDomains(): array
    {
        return ['myntra.com'];
    }

    protected function defaultImage(): string
    {
        return '/assets/products/nike-shoes.svg';
    }
}
