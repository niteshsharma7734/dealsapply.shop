<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->foreignId('store_id')->constrained('stores')->cascadeOnDelete();
            $table->foreignId('category_id')->nullable()->constrained('categories')->nullOnDelete();
            $table->string('external_id', 120)->nullable()->index();
            $table->string('slug', 200)->unique();
            $table->string('title', 255);
            $table->string('brand', 120)->nullable()->index();
            $table->string('model_number', 120)->nullable()->index();
            $table->string('sku', 120)->nullable()->index();
            $table->string('upc_ean', 60)->nullable()->index();
            $table->string('match_key', 180)->nullable()->index();
            $table->text('product_url');
            $table->text('affiliate_url')->nullable();
            $table->string('primary_image')->nullable();
            $table->text('description')->nullable();
            $table->json('specifications')->nullable();
            $table->decimal('current_price', 12, 2)->index();
            $table->decimal('original_price', 12, 2)->nullable();
            $table->decimal('lowest_price', 12, 2)->nullable()->index();
            $table->decimal('highest_price', 12, 2)->nullable();
            $table->decimal('average_price', 12, 2)->nullable();
            $table->unsignedTinyInteger('discount_percentage')->default(0)->index();
            $table->string('currency', 8)->default('INR');
            $table->boolean('in_stock')->default(true)->index();
            $table->string('availability_text', 120)->default('In Stock');
            $table->string('shipping_info', 180)->nullable();
            $table->boolean('tracking_enabled')->default(true)->index();
            $table->boolean('is_featured')->default(false)->index();
            $table->unsignedInteger('popularity_score')->default(0)->index();
            $table->string('data_source', 60)->default('demo_adapter');
            $table->decimal('rating', 3, 2)->default(4.50);
            $table->unsignedInteger('reviews_count')->default(0);
            $table->timestamp('last_checked_at')->nullable();
            $table->timestamp('last_price_drop_at')->nullable()->index();
            $table->timestamps();

            $table->unique(['store_id', 'external_id']);
        });

        Schema::create('product_images', function (Blueprint $table) {
            $table->id();
            $table->foreignId('product_id')->constrained('products')->cascadeOnDelete();
            $table->string('image_url');
            $table->string('webp_url')->nullable();
            $table->string('alt_text')->nullable();
            $table->unsignedInteger('sort_order')->default(0);
            $table->boolean('is_primary')->default(false);
            $table->timestamps();
        });

        Schema::create('product_prices', function (Blueprint $table) {
            $table->id();
            $table->foreignId('product_id')->constrained('products')->cascadeOnDelete();
            $table->decimal('price', 12, 2);
            $table->decimal('original_price', 12, 2)->nullable();
            $table->unsignedTinyInteger('discount_percentage')->default(0);
            $table->boolean('in_stock')->default(true);
            $table->string('source', 60)->default('demo_adapter');
            $table->timestamp('recorded_at')->index();
            $table->timestamps();

            $table->index(['product_id', 'recorded_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('product_prices');
        Schema::dropIfExists('product_images');
        Schema::dropIfExists('products');
    }
};
