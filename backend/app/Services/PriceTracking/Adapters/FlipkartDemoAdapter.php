<?php

namespace App\Services\PriceTracking\Adapters;

class FlipkartDemoAdapter extends BaseDemoAdapter
{
    protected function supportedDomains(): array
    {
        return ['flipkart.com', 'fkrt.it'];
    }

    protected function defaultImage(): string
    {
        return '/assets/products/earbuds.svg';
    }

    public function extractExternalId(string $url): string
    {
        if (preg_match('#/p/(itm[a-zA-Z0-9]+)#i', $url, $matches)) {
            return strtoupper($matches[1]);
        }

        return parent::extractExternalId($url);
    }
}
