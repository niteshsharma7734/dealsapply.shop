<?php

namespace App\Services\Coupons;

use App\Models\Coupon;

class CouponService
{
    public function verify(Coupon $coupon, bool $isValid = true): Coupon
    {
        $coupon->forceFill([
            'is_verified' => $isValid,
            'verification_status' => $isValid ? 'verified' : 'failed',
            'verified_at' => now(),
            'is_active' => $isValid ? $coupon->is_active : false,
        ])->save();

        return $coupon->fresh('store');
    }

    public function recordFeedback(Coupon $coupon, bool $worked): Coupon
    {
        if ($worked) {
            $coupon->increment('success_count');
        } else {
            $coupon->increment('failure_count');
        }

        return $coupon->fresh('store');
    }

    public function expireOutdatedCoupons(): int
    {
        return Coupon::query()
            ->where('is_active', true)
            ->whereNotNull('expires_at')
            ->where('expires_at', '<', now())
            ->update(['is_active' => false]);
    }
}
