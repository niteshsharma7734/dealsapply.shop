<?php

namespace App\Services\PriceTracking\Adapters;

class AjioDemoAdapter extends BaseDemoAdapter
{
    protected function supportedDomains(): array
    {
        return ['ajio.com'];
    }

    protected function defaultImage(): string
    {
        return '/assets/products/sneakers-blue.svg';
    }
}
