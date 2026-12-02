<?php

namespace App\Services\Security;

use InvalidArgumentException;

class UrlSafetyValidator
{
    public function validateProductUrl(string $url): array
    {
        $trimmed = trim($url);
        if (! filter_var($trimmed, FILTER_VALIDATE_URL)) {
            throw new InvalidArgumentException('Please enter a valid product URL.');
        }

        $parts = parse_url($trimmed);
        $scheme = strtolower($parts['scheme'] ?? '');
        $host = strtolower($parts['host'] ?? '');

        if (! in_array($scheme, ['http', 'https'], true) || $host === '') {
            throw new InvalidArgumentException('Only HTTP and HTTPS retailer URLs are permitted.');
        }

        if ($this->isPrivateOrLocalHost($host)) {
            throw new InvalidArgumentException('Local or private network URLs are blocked for security.');
        }

        $normalizedHost = preg_replace('/^www\./', '', $host);

        return [
            'url' => $trimmed,
            'host' => $normalizedHost,
            'path' => $parts['path'] ?? '/',
            'query' => $parts['query'] ?? '',
        ];
    }

    private function isPrivateOrLocalHost(string $host): bool
    {
        if (in_array($host, ['localhost', '127.0.0.1', '::1', '0.0.0.0'], true) || str_ends_with($host, '.local') || str_ends_with($host, '.internal')) {
            return true;
        }

        if (filter_var($host, FILTER_VALIDATE_IP)) {
            return filter_var(
                $host,
                FILTER_VALIDATE_IP,
                FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE
            ) === false;
        }

        return false;
    }
}
