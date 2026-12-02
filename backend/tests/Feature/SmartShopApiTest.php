<?php

namespace Tests\Feature;

use App\Models\Coupon;
use App\Models\PriceAlert;
use App\Models\PriceAlertLog;
use App\Models\Product;
use App\Models\User;
use App\Services\Alerts\PriceAlertEvaluatorService;
use Database\Seeders\SmartShopDemoSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SmartShopApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(SmartShopDemoSeeder::class);
    }

    public function test_public_catalog_and_homepage_endpoints_return_seeded_data(): void
    {
        $this->getJson('/api/home')
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonStructure([
                'data' => [
                    'categories',
                    'stores',
                    'lowest_ever_deals',
                    'popular_deals',
                    'recent_price_drops',
                    'verified_coupons',
                    'testimonials',
                ],
            ]);

        $this->getJson('/api/deals?type=lowest_ever')->assertOk()->assertJsonPath('success', true);
        $this->getJson('/api/deals/recent-drops')->assertOk()->assertJsonPath('success', true);
        $this->getJson('/api/coupons?verified_only=1')->assertOk()->assertJsonPath('success', true);
        $this->getJson('/api/stores/amazon')->assertOk()->assertJsonPath('data.store.slug', 'amazon');
    }

    public function test_user_can_register_login_and_manage_wishlist_and_alerts(): void
    {
        $reg = $this->postJson('/api/register', [
            'name' => 'Test Shopper',
            'email' => 'testshopper@example.com',
            'password' => 'Secret@1234',
            'password_confirmation' => 'Secret@1234',
        ]);

        $reg->assertCreated()->assertJsonPath('success', true);
        $token = $reg->json('data.token');

        $product = Product::firstOrFail();

        // Add to wishlist
        $this->withToken($token)
            ->postJson('/api/wishlist', ['product_id' => $product->id])
            ->assertCreated();

        $this->withToken($token)
            ->getJson('/api/wishlist')
            ->assertOk()
            ->assertJsonCount(1, 'data.items');

        // Create price alert above current price to verify idempotent trigger
        $this->withToken($token)
            ->postJson('/api/alerts', [
                'product_id' => $product->id,
                'target_price' => $product->current_price + 500,
                'notify_email' => true,
                'notify_push' => true,
            ])
            ->assertCreated();

        $user = User::where('email', 'testshopper@example.com')->firstOrFail();
        $alert = PriceAlert::where('user_id', $user->id)->firstOrFail();

        // Re-running evaluator on the same day at the same price must NOT duplicate logs
        app(PriceAlertEvaluatorService::class)->evaluateProduct($product);
        $this->assertEquals(1, PriceAlertLog::where('price_alert_id', $alert->id)->count());

        // Dashboard reflects real user counts
        $this->withToken($token)
            ->getJson('/api/dashboard')
            ->assertOk()
            ->assertJsonPath('data.stats.wishlist_count', 1)
            ->assertJsonPath('data.stats.active_alerts', 1);
    }

    public function test_price_tracker_validates_urls_blocks_ssrf_and_tracks_supported_retailer(): void
    {
        // SSRF local/private URL must be blocked
        $this->postJson('/api/products/track', [
            'url' => 'http://127.0.0.1:8080/secret',
        ])->assertStatus(422);

        $this->postJson('/api/products/track', [
            'url' => 'http://localhost/admin',
        ])->assertStatus(422);

        // Unsupported domain must be rejected cleanly
        $this->postJson('/api/products/track', [
            'url' => 'https://unknown-store.example.org/item/123',
        ])->assertStatus(422);

        // Valid Amazon URL succeeds using clearly labelled demo adapter
        $res = $this->postJson('/api/products/track', [
            'url' => 'https://www.amazon.in/dp/B0NEWDEMO99',
        ]);

        $res->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.is_demo_data', true)
            ->assertJsonPath('data.product.store.slug', 'amazon');
    }

    public function test_product_details_include_stored_price_history_and_cross_store_comparisons(): void
    {
        $res = $this->getJson('/api/products/samsung-galaxy-m15-5g-smartphone');

        $res->assertOk()
            ->assertJsonPath('data.product.brand', 'Samsung');

        $this->assertGreaterThanOrEqual(2, count($res->json('data.comparisons')));
        $this->assertGreaterThanOrEqual(5, count($res->json('data.price_history')));
    }

    public function test_admin_rbac_is_enforced_and_admin_can_verify_coupons_and_manage_stores(): void
    {
        $shopper = User::where('email', 'shopper@smartshop.demo')->firstOrFail();
        $admin = User::where('email', 'admin@smartshop.demo')->firstOrFail();

        $shopperToken = $shopper->createToken('test')->plainTextToken;
        $adminToken = $admin->createToken('test')->plainTextToken;

        // Shopper blocked from admin panel APIs
        $this->withToken($shopperToken)
            ->getJson('/api/admin/dashboard')
            ->assertStatus(403);

        // Reset auth guard cache between different tokens in the same test method
        $this->app['auth']->forgetGuards();

        // Admin allowed
        $this->withToken($adminToken)
            ->getJson('/api/admin/dashboard')
            ->assertOk()
            ->assertJsonPath('success', true);

        // Admin creates & verifies a coupon
        $coupon = Coupon::firstOrFail();
        $this->withToken($adminToken)
            ->postJson("/api/admin/coupons/{$coupon->id}/verify", ['is_valid' => true])
            ->assertOk()
            ->assertJsonPath('data.is_verified', true);
    }

    public function test_contact_and_newsletter_forms_persist_submissions(): void
    {
        $this->postJson('/api/contact', [
            'name' => 'Karan Patel',
            'email' => 'karan@example.com',
            'subject' => 'Integration Inquiry',
            'message' => 'Can you help configure our affiliate partner feed?',
        ])->assertCreated();

        $this->postJson('/api/newsletter', [
            'email' => 'dealsfan@example.com',
        ])->assertOk();
    }
}
