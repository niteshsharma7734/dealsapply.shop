<?php

use App\Jobs\CheckTrackedProductsJob;
use App\Models\Deal;
use App\Services\Coupons\CouponService;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Artisan::command('smartshop:check-prices {--limit=25}', function (int $limit = 25) {
    CheckTrackedProductsJob::dispatchSync((int) $this->option('limit'));
    $this->info('Checked tracked product prices.');
})->purpose('Run SmartShop tracked product price refresh');

Artisan::command('smartshop:expire-promotions', function (CouponService $couponService) {
    $expiredCoupons = $couponService->expireOutdatedCoupons();
    $expiredDeals = Deal::where('status', 'approved')
        ->whereNotNull('expires_at')
        ->where('expires_at', '<', now())
        ->update(['status' => 'expired']);

    $this->info("Expired {$expiredCoupons} coupons and {$expiredDeals} deals.");
})->purpose('Expire outdated deals and coupons');

Schedule::job(new CheckTrackedProductsJob(25))->everyThirtyMinutes()->withoutOverlapping();
Schedule::command('smartshop:expire-promotions')->hourly();
