<?php

namespace App\Services\PriceTracking\Adapters;

class AmazonDemoAdapter extends BaseDemoAdapter
{
    protected function supportedDomains(): array
    {
        return ['amazon.in', 'amazon.com', 'amzn.in', 'amzn.to'];
    }

    protected function defaultImage(): string
    {
        return '/assets/products/smartphone.svg';
    }

    public function extractExternalId(string $url): string
    {
        if (preg_match('#/(?:dp|gp/product)/([A-Z0-9]{6,15})#i', $url, $matches)) {
            return strtoupper($matches[1]);
        }

        return parent::extractExternalId($url);
    }
}
