<?php

namespace App\Services\PriceTracking\Adapters;

use App\Models\Product;
use App\Models\RetailerIntegration;
use App\Models\Store;
use App\Services\PriceTracking\RetailerAdapterInterface;
use App\Services\PriceTracking\RetailerProductPayload;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use RuntimeException;

abstract class BaseDemoAdapter implements RetailerAdapterInterface
{
    abstract protected function supportedDomains(): array;

    abstract protected function defaultImage(): string;

    public function supportsHost(string $host): bool
    {
        $cleanHost = strtolower(preg_replace('/^www\./', '', $host));
        foreach ($this->supportedDomains() as $domain) {
            if ($cleanHost === $domain || str_ends_with($cleanHost, '.'.$domain)) {
                return true;
            }
        }

        return false;
    }

    public function extractExternalId(string $url): string
    {
        $path = parse_url($url, PHP_URL_PATH) ?? '';
        $segments = array_values(array_filter(explode('/', trim($path, '/'))));
        $last = end($segments) ?: 'ITEM';

        return strtoupper(Str::limit(preg_replace('/[^A-Za-z0-9_-]/', '', $last), 40, ''));
    }

    public function fetchProductData(string $url, Store $store, ?RetailerIntegration $integration = null): RetailerProductPayload
    {
        if ($integration && $integration->mode === 'live_api') {
            return $this->fetchFromLiveIntegration($url, $store, $integration);
        }

        $externalId = $this->extractExternalId($url);
        $existing = Product::query()
            ->where('store_id', $store->id)
            ->where(function ($q) use ($externalId, $url) {
                $q->where('external_id', $externalId)->orWhere('product_url', $url);
            })
            ->first();

        if ($existing) {
            return new RetailerProductPayload(
                externalId: $existing->external_id ?: $externalId,
                title: $existing->title,
                currentPrice: (float) $existing->current_price,
                originalPrice: (float) ($existing->original_price ?: $existing->current_price),
                brand: $existing->brand ?: $store->name,
                modelNumber: $existing->model_number,
                sku: $existing->sku,
                primaryImage: $existing->primary_image ?: $this->defaultImage(),
                description: $existing->description ?: 'Tracked via SmartShop Demo Adapter.',
                specifications: $existing->specifications ?? [],
                inStock: (bool) $existing->in_stock,
                availabilityText: $existing->availability_text ?: 'In Stock',
                shippingInfo: $existing->shipping_info ?: 'Standard Retailer Delivery',
                source: 'demo_adapter',
                isDemoData: true,
                matchKey: $existing->match_key,
            );
        }

        // Deterministic payload derived from the pasted URL for demo preview when live API credentials aren't configured
        $pathTitle = $this->deriveReadableTitleFromUrl($url, $store->name, $externalId);
        $seed = crc32($url);
        $originalPrice = 1999 + ($seed % 18) * 500;
        $discountPct = 20 + ($seed % 35);
        $currentPrice = round($originalPrice * (1 - $discountPct / 100), 0);

        return new RetailerProductPayload(
            externalId: $externalId,
            title: $pathTitle,
            currentPrice: $currentPrice,
            originalPrice: $originalPrice,
            brand: $this->guessBrandFromTitle($pathTitle, $store->name),
            modelNumber: 'DEMO-'.substr($externalId, 0, 8),
            sku: strtoupper($store->slug).'-'.substr($externalId, 0, 10),
            primaryImage: $this->defaultImage(),
            description: "Tracked from {$store->name} using SmartShop's clearly labelled Demo Adapter. Connect an authorized {$store->name} Partner/Affiliate API in Admin Integrations for live pricing.",
            specifications: [
                'Retailer' => $store->name,
                'Adapter Mode' => 'Demo Adapter (Configure Live API in Admin)',
                'External Reference' => $externalId,
            ],
            inStock: true,
            availabilityText: 'In Stock (Demo Adapter)',
            shippingInfo: 'Standard Delivery (Demo Adapter)',
            source: 'demo_adapter',
            isDemoData: true,
            matchKey: Str::slug($pathTitle),
        );
    }

    protected function fetchFromLiveIntegration(string $url, Store $store, RetailerIntegration $integration): RetailerProductPayload
    {
        if (! $integration->api_endpoint || empty($integration->credentials_encrypted)) {
            throw new RuntimeException("{$store->name} is set to live_api mode, but API endpoint or credentials are missing.");
        }

        $response = Http::timeout(8)
            ->withHeaders(['Accept' => 'application/json'])
            ->get($integration->api_endpoint, ['url' => $url]);

        if (! $response->successful()) {
            throw new RuntimeException("Authorized {$store->name} API returned HTTP {$response->status()}.");
        }

        $data = $response->json();

        return new RetailerProductPayload(
            externalId: (string) ($data['external_id'] ?? $this->extractExternalId($url)),
            title: (string) ($data['title'] ?? 'Verified Retailer Product'),
            currentPrice: (float) ($data['price'] ?? 0),
            originalPrice: (float) ($data['original_price'] ?? $data['price'] ?? 0),
            brand: (string) ($data['brand'] ?? $store->name),
            modelNumber: $data['model_number'] ?? null,
            sku: $data['sku'] ?? null,
            primaryImage: $data['image_url'] ?? $this->defaultImage(),
            description: (string) ($data['description'] ?? ''),
            specifications: (array) ($data['specifications'] ?? []),
            inStock: (bool) ($data['in_stock'] ?? true),
            availabilityText: (string) ($data['availability_text'] ?? 'In Stock'),
            shippingInfo: (string) ($data['shipping_info'] ?? 'Standard Shipping'),
            source: 'authorized_api',
            isDemoData: false,
            matchKey: $data['match_key'] ?? null,
        );
    }

    protected function deriveReadableTitleFromUrl(string $url, string $storeName, string $externalId): string
    {
        $path = trim(parse_url($url, PHP_URL_PATH) ?? '', '/');
        $segments = array_values(array_filter(explode('/', $path), fn ($seg) => strlen($seg) > 3 && ! in_array(strtolower($seg), ['dp', 'gp', 'product', 'buy', 'p'], true)));
        if (! empty($segments)) {
            $candidate = str_replace(['-', '_'], ' ', $segments[0]);
            $clean = trim(preg_replace('/\s+/', ' ', $candidate));
            if (strlen($clean) >= 4) {
                return Str::title(Str::limit($clean, 80, ''));
            }
        }

        return "{$storeName} Tracked Product ({$externalId})";
    }

    protected function guessBrandFromTitle(string $title, string $fallback): string
    {
        $parts = explode(' ', trim($title));

        return count($parts) > 0 && strlen($parts[0]) > 1 ? $parts[0] : $fallback;
    }
}
