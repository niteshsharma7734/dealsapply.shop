<?php

namespace Database\Seeders;

use App\Models\AppNotification;
use App\Models\Banner;
use App\Models\Category;
use App\Models\Coupon;
use App\Models\Deal;
use App\Models\PriceAlert;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\ProductPrice;
use App\Models\RetailerIntegration;
use App\Models\Review;
use App\Models\Role;
use App\Models\SiteSetting;
use App\Models\Store;
use App\Models\User;
use App\Models\Wishlist;
use App\Models\WishlistItem;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class SmartShopDemoSeeder extends Seeder
{
    public function run(): void
    {
        $adminRole = Role::updateOrCreate(
            ['slug' => 'admin'],
            [
                'name' => 'Administrator',
                'description' => 'Full platform governance, integrations, deals, and user administration.',
                'permissions' => ['*'],
            ]
        );

        $userRole = Role::updateOrCreate(
            ['slug' => 'user'],
            [
                'name' => 'Shopper',
                'description' => 'Standard shopper with price tracking, wishlist, and alert permissions.',
                'permissions' => ['track.products', 'manage.wishlist', 'manage.alerts'],
            ]
        );

        $admin = User::updateOrCreate(
            ['email' => 'admin@smartshop.demo'],
            [
                'role_id' => $adminRole->id,
                'name' => 'Aarav Mehta (Admin)',
                'phone' => '+91-9876543210',
                'status' => 'active',
                'email_verified_at' => now(),
                'password' => Hash::make('Admin@12345'),
                'notification_preferences' => [
                    'email_alerts' => true,
                    'push_alerts' => true,
                    'weekly_digest' => true,
                    'coupon_updates' => true,
                ],
            ]
        );

        $shopper = User::updateOrCreate(
            ['email' => 'shopper@smartshop.demo'],
            [
                'role_id' => $userRole->id,
                'name' => 'Riya Sharma',
                'phone' => '+91-9811223344',
                'status' => 'active',
                'email_verified_at' => now(),
                'password' => Hash::make('Shopper@12345'),
                'notification_preferences' => [
                    'email_alerts' => true,
                    'push_alerts' => true,
                    'weekly_digest' => true,
                    'coupon_updates' => true,
                ],
            ]
        );

        $storesData = [
            [
                'name' => 'Amazon India',
                'slug' => 'amazon',
                'domain' => 'amazon.in',
                'website_url' => 'https://www.amazon.in',
                'affiliate_base_url' => 'https://www.amazon.in',
                'affiliate_tag' => 'smartshop-demo-21',
                'accent_color' => '#FF9900',
                'logo_url' => '/assets/stores/amazon.svg',
                'description' => 'Authorized demo catalog adapter for Amazon India electronics, fashion, and home essentials.',
                'adapter_class' => 'App\\Services\\PriceTracking\\Adapters\\AmazonDemoAdapter',
                'is_featured' => true,
                'sort_order' => 1,
                'adapter_key' => 'amazon_paapi_v5',
            ],
            [
                'name' => 'Flipkart',
                'slug' => 'flipkart',
                'domain' => 'flipkart.com',
                'website_url' => 'https://www.flipkart.com',
                'affiliate_base_url' => 'https://www.flipkart.com',
                'affiliate_tag' => 'smartshopdemo',
                'accent_color' => '#2874F0',
                'logo_url' => '/assets/stores/flipkart.svg',
                'description' => 'Authorized demo affiliate feed adapter for Flipkart smartphones, TVs, and lifestyle.',
                'adapter_class' => 'App\\Services\\PriceTracking\\Adapters\\FlipkartDemoAdapter',
                'is_featured' => true,
                'sort_order' => 2,
                'adapter_key' => 'flipkart_affiliate_v1',
            ],
            [
                'name' => 'Myntra',
                'slug' => 'myntra',
                'domain' => 'myntra.com',
                'website_url' => 'https://www.myntra.com',
                'affiliate_base_url' => 'https://www.myntra.com',
                'affiliate_tag' => 'smartshop_myntra',
                'accent_color' => '#FF3F6C',
                'logo_url' => '/assets/stores/myntra.svg',
                'description' => 'Fashion, footwear, and grooming deals adapter.',
                'adapter_class' => 'App\\Services\\PriceTracking\\Adapters\\MyntraDemoAdapter',
                'is_featured' => true,
                'sort_order' => 3,
                'adapter_key' => 'myntra_partner_v1',
            ],
            [
                'name' => 'Ajio',
                'slug' => 'ajio',
                'domain' => 'ajio.com',
                'website_url' => 'https://www.ajio.com',
                'affiliate_base_url' => 'https://www.ajio.com',
                'affiliate_tag' => 'smartshop_ajio',
                'accent_color' => '#2C4152',
                'logo_url' => '/assets/stores/ajio.svg',
                'description' => 'Curated apparel, sneakers, and accessories feed.',
                'adapter_class' => 'App\\Services\\PriceTracking\\Adapters\\AjioDemoAdapter',
                'is_featured' => true,
                'sort_order' => 4,
                'adapter_key' => 'ajio_affiliate_v1',
            ],
            [
                'name' => 'Tata CLiQ',
                'slug' => 'tata-cliq',
                'domain' => 'tatacliq.com',
                'website_url' => 'https://www.tatacliq.com',
                'affiliate_base_url' => 'https://www.tatacliq.com',
                'affiliate_tag' => 'smartshop_cliq',
                'accent_color' => '#DA1C5C',
                'logo_url' => '/assets/stores/tatacliq.svg',
                'description' => 'Authentic electronics, watches, and apparel partner adapter.',
                'adapter_class' => 'App\\Services\\PriceTracking\\Adapters\\TataCliqDemoAdapter',
                'is_featured' => true,
                'sort_order' => 5,
                'adapter_key' => 'tatacliq_feed_v1',
            ],
        ];

        $stores = [];
        foreach ($storesData as $s) {
            $adapterKey = $s['adapter_key'];
            unset($s['adapter_key']);
            $store = Store::updateOrCreate(['slug' => $s['slug']], $s);
            $stores[$store->slug] = $store;

            RetailerIntegration::updateOrCreate(
                ['adapter_key' => $adapterKey],
                [
                    'store_id' => $store->id,
                    'name' => $store->name.' Official Feed (Demo Adapter)',
                    'mode' => 'demo_adapter',
                    'api_endpoint' => $store->website_url.'/api/demo-feed',
                    'rate_limit_per_minute' => 60,
                    'is_enabled' => true,
                    'last_sync_at' => now()->subMinutes(15),
                    'last_status' => 'demo_ready',
                ]
            );
        }

        $categoriesData = [
            ['name' => 'Clothing', 'slug' => 'clothing', 'icon' => 'Shirt', 'banner_color' => '#6D28D9', 'sort_order' => 1, 'description' => 'Trendy ethnic wear, casuals, activewear, and footwear deals.'],
            ['name' => 'Electronics', 'slug' => 'electronics', 'icon' => 'Laptop', 'banner_color' => '#4F46E5', 'sort_order' => 2, 'description' => 'Smartphones, audio gear, laptops, smartwatches, and TVs.'],
            ['name' => 'Fashion Accessories', 'slug' => 'fashion-accessories', 'icon' => 'Headphones', 'banner_color' => '#7C3AED', 'sort_order' => 3, 'description' => 'Watches, backpacks, sunglasses, and everyday accessories.'],
            ['name' => 'Grooming', 'slug' => 'grooming', 'icon' => 'Sparkles', 'banner_color' => '#EC4899', 'sort_order' => 4, 'description' => 'Skincare, trimmers, fragrances, and personal care essentials.'],
            ['name' => 'Grocery', 'slug' => 'grocery', 'icon' => 'ShoppingCart', 'banner_color' => '#10B981', 'sort_order' => 5, 'description' => 'Pantry staples, gourmet coffee, snacks, and household supplies.'],
            ['name' => 'Home & Kitchen', 'slug' => 'home-kitchen', 'icon' => 'Home', 'banner_color' => '#F59E0B', 'sort_order' => 6, 'description' => 'Air fryers, cookware, smart appliances, and home decor.'],
        ];

        $categories = [];
        foreach ($categoriesData as $c) {
            $cat = Category::updateOrCreate(['slug' => $c['slug']], array_merge($c, ['is_featured' => true, 'is_active' => true]));
            $categories[$cat->slug] = $cat;
        }

        $productsSpec = [
            [
                'store' => 'amazon',
                'category' => 'clothing',
                'external_id' => 'B0DEMO-NIKE7',
                'slug' => 'nike-revolution-7-running-shoes-amazon',
                'title' => 'Nike Revolution 7 Men Road Running Shoes',
                'brand' => 'Nike',
                'model_number' => 'FB2207-002',
                'sku' => 'NK-REV7-AMZ',
                'match_key' => 'nike-revolution-7',
                'product_url' => 'https://www.amazon.in/dp/B0DEMO-NIKE7',
                'primary_image' => '/assets/products/nike-shoes.svg',
                'current_price' => 1999,
                'original_price' => 7999,
                'deal_type' => 'lowest_ever',
                'badge_text' => '75% OFF',
                'is_featured' => true,
                'popularity_score' => 980,
                'shipping_info' => 'Free Prime Delivery by Tomorrow',
                'description' => 'Foam midsole delivers a soft, smooth ride with extra forefoot room for everyday road runs.',
                'specs' => ['Upper' => 'Breathable Mesh', 'Sole' => 'Rubber Waffle Outsole', 'Weight' => '286g'],
                'history' => [5499, 4999, 4499, 4299, 3699, 3499, 2899, 2599, 2499, 1999],
            ],
            [
                'store' => 'myntra',
                'category' => 'clothing',
                'external_id' => 'MYN-NIKE7-01',
                'slug' => 'nike-revolution-7-running-shoes-myntra',
                'title' => 'Nike Revolution 7 Men Road Running Shoes',
                'brand' => 'Nike',
                'model_number' => 'FB2207-002',
                'sku' => 'NK-REV7-MYN',
                'match_key' => 'nike-revolution-7',
                'product_url' => 'https://www.myntra.com/sports-shoes/nike/nike-revolution-7/24981122/buy',
                'primary_image' => '/assets/products/nike-shoes.svg',
                'current_price' => 2399,
                'original_price' => 7999,
                'deal_type' => 'trending',
                'badge_text' => '70% OFF',
                'is_featured' => false,
                'popularity_score' => 640,
                'shipping_info' => 'Free delivery on orders above ₹1,199',
                'description' => 'Nike Revolution 7 official Myntra listing for cross-store price comparison.',
                'specs' => ['Upper' => 'Breathable Mesh', 'Color' => 'Wolf Grey / Volt'],
                'history' => [5999, 5299, 4599, 3999, 3499, 2999, 2699, 2399],
            ],
            [
                'store' => 'flipkart',
                'category' => 'electronics',
                'external_id' => 'FLK-BOAT121',
                'slug' => 'boat-airdopes-121-pro-tws-flipkart',
                'title' => 'boAt Airdopes 121 Pro True Wireless Earbuds',
                'brand' => 'boAt',
                'model_number' => 'AD121PRO',
                'sku' => 'BOAT-121-FLK',
                'match_key' => 'boat-airdopes-121',
                'product_url' => 'https://www.flipkart.com/boat-airdopes-121-pro/p/itmDEMO121',
                'primary_image' => '/assets/products/earbuds.svg',
                'current_price' => 1499,
                'original_price' => 3999,
                'deal_type' => 'lowest_ever',
                'badge_text' => '63% OFF',
                'is_featured' => true,
                'popularity_score' => 950,
                'shipping_info' => 'Free Express Delivery',
                'description' => '40H playback, ASAP Charge, 10mm drivers, and ENx environmental noise cancellation.',
                'specs' => ['Playback' => '40 Hours', 'Bluetooth' => 'v5.3', 'Water Resistance' => 'IPX4'],
                'history' => [2999, 2699, 2499, 2199, 1999, 1899, 1799, 1599, 1499],
            ],
            [
                'store' => 'amazon',
                'category' => 'electronics',
                'external_id' => 'B0DEMO-BOAT121',
                'slug' => 'boat-airdopes-121-pro-tws-amazon',
                'title' => 'boAt Airdopes 121 Pro True Wireless Earbuds',
                'brand' => 'boAt',
                'model_number' => 'AD121PRO',
                'sku' => 'BOAT-121-AMZ',
                'match_key' => 'boat-airdopes-121',
                'product_url' => 'https://www.amazon.in/dp/B0DEMO-BOAT121',
                'primary_image' => '/assets/products/earbuds.svg',
                'current_price' => 1699,
                'original_price' => 3999,
                'deal_type' => 'todays_best',
                'badge_text' => '58% OFF',
                'is_featured' => false,
                'popularity_score' => 710,
                'shipping_info' => 'Free Delivery',
                'description' => 'boAt Airdopes 121 Pro comparison listing on Amazon India.',
                'specs' => ['Playback' => '40 Hours', 'Bluetooth' => 'v5.3'],
                'history' => [2999, 2499, 2199, 1999, 1899, 1799, 1699],
            ],
            [
                'store' => 'amazon',
                'category' => 'electronics',
                'external_id' => 'B0DEMO-M15',
                'slug' => 'samsung-galaxy-m15-5g-smartphone',
                'title' => 'Samsung Galaxy M15 5G (Celestial Blue, 6GB, 128GB)',
                'brand' => 'Samsung',
                'model_number' => 'SM-M156B',
                'sku' => 'SAM-M15-AMZ',
                'match_key' => 'samsung-galaxy-m15',
                'product_url' => 'https://www.amazon.in/dp/B0DEMO-M15',
                'primary_image' => '/assets/products/smartphone.svg',
                'current_price' => 9499,
                'original_price' => 18999,
                'deal_type' => 'lowest_ever',
                'badge_text' => '50% OFF',
                'is_featured' => true,
                'popularity_score' => 990,
                'shipping_info' => 'Free 1-Day Delivery + Bank Cashback',
                'description' => 'Super AMOLED 90Hz display, 6000mAh battery, MediaTek Dimensity 6100+ 5G processor.',
                'specs' => ['Display' => '6.5" sAMOLED 90Hz', 'Battery' => '6000 mAh', 'Camera' => '50MP Triple'],
                'history' => [15999, 14999, 13999, 12999, 12499, 11999, 10999, 10499, 9499],
            ],
            [
                'store' => 'flipkart',
                'category' => 'electronics',
                'external_id' => 'FLK-SAMM15',
                'slug' => 'samsung-galaxy-m15-5g-flipkart',
                'title' => 'Samsung Galaxy M15 5G (Celestial Blue, 6GB, 128GB)',
                'brand' => 'Samsung',
                'model_number' => 'SM-M156B',
                'sku' => 'SAM-M15-FLK',
                'match_key' => 'samsung-galaxy-m15',
                'product_url' => 'https://www.flipkart.com/samsung-galaxy-m15-5g/p/itmM15DEMO',
                'primary_image' => '/assets/products/smartphone.svg',
                'current_price' => 9999,
                'original_price' => 18999,
                'deal_type' => 'trending',
                'badge_text' => '47% OFF',
                'is_featured' => false,
                'popularity_score' => 810,
                'shipping_info' => 'Open Box Delivery Available',
                'description' => 'Samsung Galaxy M15 5G Flipkart seller listing for cross-retailer price check.',
                'specs' => ['Display' => '6.5" sAMOLED', 'Battery' => '6000 mAh'],
                'history' => [15999, 14499, 13499, 12499, 11499, 10999, 9999],
            ],
            [
                'store' => 'tata-cliq',
                'category' => 'fashion-accessories',
                'external_id' => 'CLIQ-FBOLT',
                'slug' => 'fire-boltt-ninja-call-pro-smartwatch',
                'title' => 'Fire-Boltt Ninja Call Pro Plus AMOLED Smartwatch',
                'brand' => 'Fire-Boltt',
                'model_number' => 'BSW085',
                'sku' => 'FB-NINJA-CLIQ',
                'match_key' => 'fire-boltt-ninja-call-pro',
                'product_url' => 'https://www.tatacliq.com/fire-boltt-ninja-call-pro/p-mp000000DEMO',
                'primary_image' => '/assets/products/smartwatch.svg',
                'current_price' => 2499,
                'original_price' => 4999,
                'deal_type' => 'lowest_ever',
                'badge_text' => '50% OFF',
                'is_featured' => true,
                'popularity_score' => 860,
                'shipping_info' => 'Free Standard Shipping',
                'description' => '1.83" HD display with Bluetooth calling, AI voice assistant, and 100+ sports modes.',
                'specs' => ['Display' => '1.83" HD', 'Calling' => 'Bluetooth Calling', 'Waterproof' => 'IP67'],
                'history' => [4499, 3999, 3499, 3299, 2999, 2799, 2499],
            ],
            [
                'store' => 'ajio',
                'category' => 'clothing',
                'external_id' => 'AJIO-SKCH-09',
                'slug' => 'skechers-go-walk-sneakers-ajio',
                'title' => 'Skechers Go Walk Flex Slip-On Sneakers',
                'brand' => 'Skechers',
                'model_number' => '216481-NVY',
                'sku' => 'SK-GOWALK-AJIO',
                'match_key' => 'skechers-go-walk',
                'product_url' => 'https://www.ajio.com/skechers-go-walk-flex/p/469DEMO01',
                'primary_image' => '/assets/products/sneakers-blue.svg',
                'current_price' => 2199,
                'original_price' => 3999,
                'deal_type' => 'lowest_ever',
                'badge_text' => '45% OFF',
                'is_featured' => true,
                'popularity_score' => 790,
                'shipping_info' => 'Free Delivery above ₹999',
                'description' => 'Air-Cooled Memory Foam cushioned comfort insole with athletic mesh upper.',
                'specs' => ['Insole' => 'Memory Foam', 'Closure' => 'Slip-On'],
                'history' => [3799, 3499, 3199, 2999, 2699, 2499, 2199],
            ],
            [
                'store' => 'amazon',
                'category' => 'home-kitchen',
                'external_id' => 'B0DEMO-AIRFRY',
                'slug' => 'philips-digital-air-fryer-hd9252',
                'title' => 'Philips Digital Air Fryer HD9252/90 (4.1L Rapid Air)',
                'brand' => 'Philips',
                'model_number' => 'HD9252/90',
                'sku' => 'PH-AF-AMZ',
                'match_key' => 'philips-air-fryer-4l',
                'product_url' => 'https://www.amazon.in/dp/B0DEMO-AIRFRY',
                'primary_image' => '/assets/products/air-fryer.svg',
                'current_price' => 6499,
                'original_price' => 11995,
                'deal_type' => 'price_drop',
                'badge_text' => '46% OFF',
                'is_featured' => true,
                'popularity_score' => 870,
                'shipping_info' => 'Free 2-Day Delivery',
                'description' => 'Rapid Air technology fries with up to 90% less fat, 7 touch presets, keep-warm mode.',
                'specs' => ['Capacity' => '4.1 Liters', 'Power' => '1400W', 'Warranty' => '2 Years'],
                'history' => [10499, 9999, 9499, 8999, 8499, 7999, 7499, 6499],
            ],
            [
                'store' => 'flipkart',
                'category' => 'electronics',
                'external_id' => 'FLK-TV-LG43',
                'slug' => 'lg-43-inch-4k-uhd-smart-tv',
                'title' => 'LG UR7500 43-inch 4K Ultra HD WebOS Smart LED TV',
                'brand' => 'LG',
                'model_number' => '43UR7500PSC',
                'sku' => 'LG-43UR-FLK',
                'match_key' => 'lg-43-4k-smart-tv',
                'product_url' => 'https://www.flipkart.com/lg-43-4k-smart-tv/p/itmLGDEMO',
                'primary_image' => '/assets/products/smart-tv.svg',
                'current_price' => 27990,
                'original_price' => 49990,
                'deal_type' => 'price_drop',
                'badge_text' => '44% OFF',
                'is_featured' => true,
                'popularity_score' => 830,
                'shipping_info' => 'Free Scheduled Installation',
                'description' => 'α5 AI Processor 4K Gen6, HDR10 Pro, Filmmaker Mode, and ThinQ AI WebOS.',
                'specs' => ['Resolution' => '3840x2160 4K', 'Refresh Rate' => '60Hz', 'Audio' => '20W AI Sound'],
                'history' => [39990, 36990, 34990, 32990, 31990, 29990, 27990],
            ],
            [
                'store' => 'amazon',
                'category' => 'electronics',
                'external_id' => 'B0DEMO-SONYWH',
                'slug' => 'sony-wh-ch720n-anc-headphones-amazon',
                'title' => 'Sony WH-CH720N Active Noise Cancelling Headphones',
                'brand' => 'Sony',
                'model_number' => 'WH-CH720N',
                'sku' => 'SN-CH720-AMZ',
                'match_key' => 'sony-wh-ch720n',
                'product_url' => 'https://www.amazon.in/dp/B0DEMO-SONYWH',
                'primary_image' => '/assets/products/headphones.svg',
                'current_price' => 7990,
                'original_price' => 14990,
                'deal_type' => 'price_drop',
                'badge_text' => '47% OFF',
                'is_featured' => true,
                'popularity_score' => 920,
                'shipping_info' => 'Free Prime Shipping',
                'description' => 'Integrated Processor V1 ANC, multipoint connection, 35 hours battery life.',
                'specs' => ['ANC' => 'Dual Noise Sensor', 'Weight' => '192g', 'Battery' => '35 Hours'],
                'history' => [12990, 11990, 10990, 9990, 9490, 8990, 7990],
            ],
            [
                'store' => 'tata-cliq',
                'category' => 'electronics',
                'external_id' => 'CLIQ-SONY720',
                'slug' => 'sony-wh-ch720n-anc-headphones-cliq',
                'title' => 'Sony WH-CH720N Active Noise Cancelling Headphones',
                'brand' => 'Sony',
                'model_number' => 'WH-CH720N',
                'sku' => 'SN-CH720-CLIQ',
                'match_key' => 'sony-wh-ch720n',
                'product_url' => 'https://www.tatacliq.com/sony-wh-ch720n/p-mpSONY720',
                'primary_image' => '/assets/products/headphones.svg',
                'current_price' => 8490,
                'original_price' => 14990,
                'deal_type' => 'todays_best',
                'badge_text' => '43% OFF',
                'is_featured' => false,
                'popularity_score' => 540,
                'shipping_info' => 'Free Express Delivery',
                'description' => 'Sony WH-CH720N comparison listing on Tata CLiQ.',
                'specs' => ['ANC' => 'Dual Noise Sensor', 'Battery' => '35 Hours'],
                'history' => [12990, 11490, 10490, 9490, 8990, 8490],
            ],
            [
                'store' => 'myntra',
                'category' => 'grooming',
                'external_id' => 'MYN-PHIL-TRIM',
                'slug' => 'philips-all-in-one-trimmer-mg3710',
                'title' => 'Philips Series 3000 9-in-1 All-in-One Trimmer',
                'brand' => 'Philips',
                'model_number' => 'MG3710/65',
                'sku' => 'PH-MG3710-MYN',
                'match_key' => 'philips-mg3710-trimmer',
                'product_url' => 'https://www.myntra.com/trimmer/philips/mg3710/198821/buy',
                'primary_image' => '/assets/products/trimmer.svg',
                'current_price' => 1299,
                'original_price' => 2195,
                'deal_type' => 'todays_best',
                'badge_text' => '41% OFF',
                'is_featured' => false,
                'popularity_score' => 760,
                'shipping_info' => 'Free Delivery',
                'description' => 'Self-sharpening steel blades, 60 minutes cordless runtime, 9 styling tools.',
                'specs' => ['Runtime' => '60 Mins', 'Blades' => 'Self-Sharpening Steel'],
                'history' => [1995, 1849, 1699, 1599, 1449, 1299],
            ],
            [
                'store' => 'amazon',
                'category' => 'grocery',
                'external_id' => 'B0DEMO-DAVI',
                'slug' => 'davidoff-rich-aroma-coffee-pack',
                'title' => 'Davidoff Rich Aroma Instant Coffee (100g Jar, Pack of 2)',
                'brand' => 'Davidoff',
                'model_number' => 'DAV-RA-200',
                'sku' => 'DAV-COF-AMZ',
                'match_key' => 'davidoff-rich-aroma-2pack',
                'product_url' => 'https://www.amazon.in/dp/B0DEMO-DAVI',
                'primary_image' => '/assets/products/coffee.svg',
                'current_price' => 899,
                'original_price' => 1450,
                'deal_type' => 'todays_best',
                'badge_text' => '38% OFF',
                'is_featured' => false,
                'popularity_score' => 680,
                'shipping_info' => 'Free Delivery on Fresh/Pantry',
                'description' => '100% Arabica freeze-dried instant coffee roasted to a rich, intense body.',
                'specs' => ['Weight' => '2 x 100g', 'Origin' => 'South America & East Africa'],
                'history' => [1350, 1250, 1150, 1050, 999, 899],
            ],
            [
                'store' => 'flipkart',
                'category' => 'electronics',
                'external_id' => 'FLK-ASUSTUF',
                'slug' => 'asus-vivobook-15-core-i5-laptop',
                'title' => 'ASUS Vivobook 15 Intel Core i5 12th Gen (16GB/512GB SSD)',
                'brand' => 'ASUS',
                'model_number' => 'X1502ZA-EJ541WS',
                'sku' => 'ASUS-VB15-FLK',
                'match_key' => 'asus-vivobook-15-i5',
                'product_url' => 'https://www.flipkart.com/asus-vivobook-15/p/itmASUSDEMO',
                'primary_image' => '/assets/products/laptop.svg',
                'current_price' => 42990,
                'original_price' => 69990,
                'deal_type' => 'price_drop',
                'badge_text' => '39% OFF',
                'is_featured' => true,
                'popularity_score' => 910,
                'shipping_info' => 'Free Next-Day Delivery',
                'description' => '15.6" FHD anti-glare display, Intel Core i5-12500H, 16GB RAM, MS Office included.',
                'specs' => ['CPU' => 'Core i5 12th Gen', 'RAM' => '16GB DDR4', 'Storage' => '512GB NVMe'],
                'history' => [58990, 54990, 51990, 48990, 46990, 44990, 42990],
            ],
            [
                'store' => 'ajio',
                'category' => 'fashion-accessories',
                'external_id' => 'AJIO-BAG-449',
                'slug' => 'wildcraft-everyday-laptop-backpack',
                'title' => 'Wildcraft Hypashield 28L Everyday Laptop Backpack',
                'brand' => 'Wildcraft',
                'model_number' => 'WC-HYPA-28',
                'sku' => 'WC-BAG-AJIO',
                'match_key' => 'wildcraft-28l-backpack',
                'product_url' => 'https://www.ajio.com/wildcraft-backpack/p/469WC28',
                'primary_image' => '/assets/products/backpack.svg',
                'current_price' => 449,
                'original_price' => 1599,
                'deal_type' => 'lowest_ever',
                'badge_text' => '72% OFF',
                'is_featured' => false,
                'popularity_score' => 740,
                'shipping_info' => 'Free Delivery',
                'description' => 'Water-resistant 28L backpack with padded 15.6" laptop sleeve and organizer pocket.',
                'specs' => ['Capacity' => '28 Liters', 'Material' => 'Ripstop Nylon'],
                'history' => [1299, 1099, 949, 799, 649, 549, 449],
            ],
        ];

        $createdProducts = [];
        foreach ($productsSpec as $idx => $spec) {
            $store = $stores[$spec['store']];
            $category = $categories[$spec['category']];
            $history = $spec['history'];
            $lowest = min($history);
            $highest = max(array_merge($history, [$spec['original_price']]));
            $avg = round(array_sum($history) / count($history), 2);
            $discount = (int) round((($spec['original_price'] - $spec['current_price']) / $spec['original_price']) * 100);

            $product = Product::updateOrCreate(
                ['slug' => $spec['slug']],
                [
                    'store_id' => $store->id,
                    'category_id' => $category->id,
                    'external_id' => $spec['external_id'],
                    'title' => $spec['title'],
                    'brand' => $spec['brand'],
                    'model_number' => $spec['model_number'],
                    'sku' => $spec['sku'],
                    'match_key' => $spec['match_key'],
                    'product_url' => $spec['product_url'],
                    'affiliate_url' => $spec['product_url'].'?tag='.($store->affiliate_tag ?? 'smartshop'),
                    'primary_image' => $spec['primary_image'],
                    'description' => $spec['description'],
                    'specifications' => $spec['specs'],
                    'current_price' => $spec['current_price'],
                    'original_price' => $spec['original_price'],
                    'lowest_price' => $lowest,
                    'highest_price' => $highest,
                    'average_price' => $avg,
                    'discount_percentage' => $discount,
                    'currency' => 'INR',
                    'in_stock' => true,
                    'availability_text' => 'In Stock',
                    'shipping_info' => $spec['shipping_info'],
                    'tracking_enabled' => true,
                    'is_featured' => $spec['is_featured'],
                    'popularity_score' => $spec['popularity_score'],
                    'data_source' => 'demo_adapter',
                    'rating' => 4.3 + (($idx % 6) * 0.1),
                    'reviews_count' => 140 + ($idx * 37),
                    'last_checked_at' => now()->subMinutes(10 + $idx),
                    'last_price_drop_at' => now()->subHours(2 + ($idx * 3)),
                ]
            );

            $createdProducts[$product->slug] = $product;

            ProductImage::updateOrCreate(
                ['product_id' => $product->id, 'sort_order' => 0],
                [
                    'image_url' => $spec['primary_image'],
                    'webp_url' => $spec['primary_image'],
                    'alt_text' => $product->title,
                    'is_primary' => true,
                ]
            );

            // Seed real historical price points across 180 days (clearly marked demo_adapter)
            ProductPrice::where('product_id', $product->id)->delete();
            $pointsCount = count($history);
            foreach ($history as $hIdx => $histPrice) {
                $daysAgo = (int) round((($pointsCount - 1 - $hIdx) / max(1, $pointsCount - 1)) * 180);
                $recordedAt = Carbon::now()->subDays($daysAgo)->setTime(10, 30);
                $histDiscount = (int) max(0, round((($spec['original_price'] - $histPrice) / $spec['original_price']) * 100));

                ProductPrice::create([
                    'product_id' => $product->id,
                    'price' => $histPrice,
                    'original_price' => $spec['original_price'],
                    'discount_percentage' => $histDiscount,
                    'in_stock' => true,
                    'source' => 'demo_adapter',
                    'recorded_at' => $recordedAt,
                ]);
            }

            $deal = Deal::updateOrCreate(
                ['slug' => $product->slug.'-deal'],
                [
                    'product_id' => $product->id,
                    'store_id' => $store->id,
                    'title' => $product->title,
                    'description' => $product->description,
                    'deal_price' => $product->current_price,
                    'original_price' => $product->original_price,
                    'discount_percentage' => $discount,
                    'deal_type' => $spec['deal_type'],
                    'badge_text' => $spec['badge_text'],
                    'deal_url' => $product->affiliate_url,
                    'status' => 'approved',
                    'is_featured' => $spec['is_featured'],
                    'starts_at' => now()->subDays(2),
                    'expires_at' => now()->addDays(14),
                    'views_count' => 240 + ($idx * 45),
                    'clicks_count' => 45 + ($idx * 11),
                ]
            );

            $deal->categories()->syncWithoutDetaching([$category->id]);
        }

        // Verified Coupons
        $couponsSpec = [
            ['store' => 'amazon', 'code' => 'SMARTAMZ10', 'title' => 'Extra 10% Instant Off on Electronics', 'type' => 'percentage', 'val' => 10, 'min' => 1999, 'max' => 1500, 'featured' => true],
            ['store' => 'amazon', 'code' => 'PRIMEHOME500', 'title' => 'Flat ₹500 Off on Home & Kitchen Orders', 'type' => 'fixed', 'val' => 500, 'min' => 2999, 'max' => 500, 'featured' => true],
            ['store' => 'flipkart', 'code' => 'FLIPDEAL15', 'title' => '15% Off on Audio & Smartwatches', 'type' => 'percentage', 'val' => 15, 'min' => 1499, 'max' => 1000, 'featured' => true],
            ['store' => 'flipkart', 'code' => 'BIGSAVE750', 'title' => 'Flat ₹750 Off on Laptops & TVs', 'type' => 'fixed', 'val' => 750, 'min' => 14999, 'max' => 750, 'featured' => false],
            ['store' => 'myntra', 'code' => 'MYNTRA20', 'title' => 'Extra 20% Off on Fashion & Footwear', 'type' => 'percentage', 'val' => 20, 'min' => 1299, 'max' => 1200, 'featured' => true],
            ['store' => 'ajio', 'code' => 'AJIOSTYLE300', 'title' => 'Flat ₹300 Off on Sneakers & Apparel', 'type' => 'fixed', 'val' => 300, 'min' => 1499, 'max' => 300, 'featured' => true],
            ['store' => 'tata-cliq', 'code' => 'CLIQTECH12', 'title' => '12% Off on Watches & Audio Gear', 'type' => 'percentage', 'val' => 12, 'min' => 1999, 'max' => 1200, 'featured' => false],
        ];

        foreach ($couponsSpec as $c) {
            $store = $stores[$c['store']];
            Coupon::updateOrCreate(
                ['store_id' => $store->id, 'code' => $c['code']],
                [
                    'title' => $c['title'],
                    'description' => 'Verified demo coupon for '.$store->name.'. Valid on eligible cart items.',
                    'discount_type' => $c['type'],
                    'discount_value' => $c['val'],
                    'min_order_amount' => $c['min'],
                    'max_discount' => $c['max'],
                    'terms' => 'Valid once per user. Minimum order ₹'.number_format($c['min']).'. Demo seed coupon.',
                    'affiliate_url' => $store->website_url,
                    'is_verified' => true,
                    'verification_status' => 'verified',
                    'verified_at' => now()->subHours(6),
                    'success_count' => 84,
                    'failure_count' => 4,
                    'starts_at' => now()->subDays(3),
                    'expires_at' => now()->addDays(45),
                    'is_active' => true,
                    'is_featured' => $c['featured'],
                ]
            );
        }

        // Wishlist & Price Alerts for Demo Shopper
        $wishlist = Wishlist::firstOrCreate(
            ['user_id' => $shopper->id, 'is_default' => true],
            ['name' => 'My Smart Wishlist']
        );

        $sampleProducts = array_values($createdProducts);
        foreach (array_slice($sampleProducts, 0, 3) as $p) {
            WishlistItem::updateOrCreate(
                ['wishlist_id' => $wishlist->id, 'product_id' => $p->id],
                [
                    'user_id' => $shopper->id,
                    'added_price' => $p->current_price + 400,
                    'notes' => 'Watching for festival drop',
                ]
            );
        }

        $alertProduct = $sampleProducts[2] ?? $sampleProducts[0];
        PriceAlert::updateOrCreate(
            ['user_id' => $shopper->id, 'product_id' => $alertProduct->id],
            [
                'target_price' => max(999, $alertProduct->current_price - 200),
                'drop_percentage_threshold' => 10,
                'notify_email' => true,
                'notify_push' => true,
                'is_active' => true,
            ]
        );

        AppNotification::firstOrCreate(
            ['user_id' => $shopper->id, 'title' => 'Price Drop Detected: Samsung Galaxy M15 5G'],
            [
                'type' => 'price_alert',
                'message' => 'Samsung Galaxy M15 5G dropped to ₹9,499 (lowest recorded price in demo history).',
                'action_url' => '/product/samsung-galaxy-m15-5g-smartphone',
                'data' => ['product_slug' => 'samsung-galaxy-m15-5g-smartphone'],
            ]
        );

        AppNotification::firstOrCreate(
            ['user_id' => $shopper->id, 'title' => 'New Verified Coupon on Amazon India'],
            [
                'type' => 'coupon',
                'message' => 'Use code SMARTAMZ10 for extra 10% instant discount on electronics.',
                'action_url' => '/coupons',
                'data' => ['code' => 'SMARTAMZ10'],
            ]
        );

        // Customer Testimonials & Reviews
        $testimonials = [
            ['name' => 'Rahul Sharma', 'role' => 'Verified SmartShop Member', 'rating' => 5, 'comment' => 'SmartShop helps me spot fake sale markups and buy right at the historical low. Saved over ₹6,400 last quarter!'],
            ['name' => 'Priya Verma', 'role' => 'Frequent Online Shopper', 'rating' => 5, 'comment' => 'The 6-month price chart and instant coupon verification saved me hours of tab switching across Amazon and Flipkart.'],
            ['name' => 'Amit Singh', 'role' => 'Tech & Gadget Enthusiast', 'rating' => 5, 'comment' => 'Best price tracker for comparing laptops and headphones across retailers. Price alerts always fire right on time.'],
        ];

        foreach ($testimonials as $t) {
            Review::updateOrCreate(
                ['reviewer_name' => $t['name'], 'product_id' => null],
                [
                    'reviewer_role' => $t['role'],
                    'rating' => $t['rating'],
                    'title' => 'Smart shopping made effortless',
                    'comment' => $t['comment'],
                    'is_verified_purchase' => true,
                    'is_featured' => true,
                    'status' => 'approved',
                ]
            );
        }

        // Banners & Site Settings
        Banner::updateOrCreate(
            ['placement' => 'why_choose_banner'],
            [
                'title' => 'Smart Shopping Made Easy!',
                'subtitle' => 'Track price history, verify coupons, set alerts, and compare stores in one place.',
                'cta_text' => 'Explore Features',
                'cta_url' => '/features',
                'is_active' => true,
                'sort_order' => 1,
            ]
        );

        $settings = [
            ['group' => 'general', 'key' => 'site_name', 'value' => 'SmartShop', 'type' => 'string', 'description' => 'Platform brand name'],
            ['group' => 'general', 'key' => 'site_tagline', 'value' => 'Smart Deals. Better Savings.', 'type' => 'string', 'description' => 'Platform tagline'],
            ['group' => 'seo', 'key' => 'meta_title', 'value' => 'SmartShop — Price History Tracker, Verified Coupons & Deals', 'type' => 'string', 'description' => 'Default SEO title'],
            ['group' => 'seo', 'key' => 'meta_description', 'value' => 'Check historical prices, set target price alerts, compare stores, and grab verified coupons across top retailers.', 'type' => 'string', 'description' => 'Default SEO description'],
            ['group' => 'smtp', 'key' => 'smtp_host', 'value' => 'sandbox.smtp.mailtrap.io', 'type' => 'string', 'description' => 'SMTP Host'],
            ['group' => 'smtp', 'key' => 'smtp_port', 'value' => '587', 'type' => 'integer', 'description' => 'SMTP Port'],
            ['group' => 'smtp', 'key' => 'smtp_from_address', 'value' => 'alerts@smartshop.demo', 'type' => 'string', 'description' => 'From email address'],
            ['group' => 'affiliate', 'key' => 'affiliate_disclosure', 'value' => 'SmartShop may earn a commission when you click tracked retailer links at no extra cost to you.', 'type' => 'string', 'description' => 'Public affiliate disclosure'],
            ['group' => 'fcm', 'key' => 'fcm_enabled', 'value' => 'false', 'type' => 'boolean', 'description' => 'Enable Firebase Cloud Messaging push alerts'],
        ];

        foreach ($settings as $setting) {
            SiteSetting::updateOrCreate(['key' => $setting['key']], $setting);
        }
    }
}
