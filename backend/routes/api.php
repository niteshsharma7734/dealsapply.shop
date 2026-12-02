<?php

use App\Http\Controllers\Api\AdminController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CouponController;
use App\Http\Controllers\Api\DealController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\PriceAlertController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\PublicCatalogController;
use App\Http\Controllers\Api\WishlistController;
use Illuminate\Support\Facades\Route;

// Public catalog & discovery
Route::get('/home', [PublicCatalogController::class, 'home']);
Route::get('/stores', [PublicCatalogController::class, 'stores']);
Route::get('/stores/{slug}', [PublicCatalogController::class, 'storeShow']);
Route::get('/categories', [PublicCatalogController::class, 'categories']);
Route::get('/categories/{slug}', [PublicCatalogController::class, 'categoryShow']);
Route::post('/contact', [PublicCatalogController::class, 'submitContact'])->middleware('throttle:10,1');
Route::post('/newsletter', [PublicCatalogController::class, 'subscribeNewsletter'])->middleware('throttle:10,1');
Route::post('/clicks', [PublicCatalogController::class, 'trackClick'])->middleware('throttle:60,1');
Route::get('/sitemap.xml', [PublicCatalogController::class, 'sitemap']);

// Authentication
Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:10,1');
Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:15,1');
Route::post('/auth/google', [AuthController::class, 'googleLogin'])->middleware('throttle:15,1');
Route::post('/forgot-password', [AuthController::class, 'forgotPassword'])->middleware('throttle:6,1');
Route::post('/reset-password', [AuthController::class, 'resetPassword'])->middleware('throttle:6,1');

// Products & Tracking
Route::get('/products', [ProductController::class, 'index']);
Route::post('/products/track', [ProductController::class, 'track'])->middleware('throttle:20,1');
Route::get('/products/{id}/price-history', [ProductController::class, 'priceHistory'])->whereNumber('id');
Route::get('/products/{slug}', [ProductController::class, 'show']);

// Deals
Route::get('/deals', [DealController::class, 'index']);
Route::get('/deals/trending', [DealController::class, 'trending']);
Route::get('/deals/recent-drops', [DealController::class, 'recentDrops']);

// Coupons
Route::get('/coupons', [CouponController::class, 'index']);
Route::get('/coupons/store/{id}', [CouponController::class, 'byStore'])->whereNumber('id');
Route::post('/coupons/{id}/feedback', [CouponController::class, 'feedback'])->whereNumber('id')->middleware('throttle:30,1');

// Authenticated User Routes
Route::middleware(['auth:sanctum', 'active'])->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);
    Route::put('/profile', [AuthController::class, 'updateProfile']);
    Route::put('/profile/password', [AuthController::class, 'updatePassword']);
    Route::post('/email/verify', [AuthController::class, 'verifyEmail']);
    Route::post('/extension/token', [AuthController::class, 'createExtensionToken']);

    // Wishlist
    Route::get('/wishlist', [WishlistController::class, 'index']);
    Route::post('/wishlist', [WishlistController::class, 'store']);
    Route::delete('/wishlist/{id}', [WishlistController::class, 'destroy']);

    // Price Alerts
    Route::get('/alerts', [PriceAlertController::class, 'index']);
    Route::post('/alerts', [PriceAlertController::class, 'store']);
    Route::put('/alerts/{id}', [PriceAlertController::class, 'update']);
    Route::delete('/alerts/{id}', [PriceAlertController::class, 'destroy']);

    // Dashboard & Notifications
    Route::get('/dashboard', [DashboardController::class, 'index']);
    Route::get('/notifications', [DashboardController::class, 'notifications']);
    Route::post('/notifications/{id}/read', [DashboardController::class, 'markNotificationRead']);
    Route::post('/notifications/read-all', [DashboardController::class, 'markAllNotificationsRead']);
    Route::post('/reviews', [DashboardController::class, 'submitReview']);

    // Admin Routes
    Route::prefix('admin')->middleware('admin')->group(function () {
        Route::get('/dashboard', [AdminController::class, 'dashboard']);

        Route::get('/products', [AdminController::class, 'products']);
        Route::post('/products', [AdminController::class, 'storeProduct']);
        Route::put('/products/{id}', [AdminController::class, 'updateProduct']);
        Route::delete('/products/{id}', [AdminController::class, 'destroyProduct']);

        Route::get('/prices', [AdminController::class, 'priceMonitoring']);
        Route::post('/prices/check', [AdminController::class, 'triggerPriceChecks']);

        Route::get('/deals', [AdminController::class, 'deals']);
        Route::post('/deals', [AdminController::class, 'storeDeal']);
        Route::put('/deals/{id}', [AdminController::class, 'updateDeal']);
        Route::delete('/deals/{id}', [AdminController::class, 'destroyDeal']);

        Route::get('/coupons', [AdminController::class, 'coupons']);
        Route::post('/coupons', [AdminController::class, 'storeCoupon']);
        Route::put('/coupons/{id}', [AdminController::class, 'updateCoupon']);
        Route::post('/coupons/{id}/verify', [AdminController::class, 'verifyCoupon']);
        Route::delete('/coupons/{id}', [AdminController::class, 'destroyCoupon']);

        Route::get('/stores', [AdminController::class, 'stores']);
        Route::post('/stores', [AdminController::class, 'storeStore']);
        Route::put('/stores/{id}', [AdminController::class, 'updateStore']);

        Route::get('/users', [AdminController::class, 'users']);
        Route::put('/users/{id}', [AdminController::class, 'updateUser']);

        Route::get('/alerts', [AdminController::class, 'alerts']);
        Route::post('/alerts/logs/{id}/retry', [AdminController::class, 'retryAlertLog']);

        Route::get('/settings', [AdminController::class, 'settings']);
        Route::put('/settings', [AdminController::class, 'updateSettings']);
        Route::put('/reviews/{id}', [AdminController::class, 'updateReviewStatus']);
        Route::post('/banners', [AdminController::class, 'upsertBanner']);
    });
});
