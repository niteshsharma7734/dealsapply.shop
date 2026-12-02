<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('coupons', function (Blueprint $table) {
            $table->id();
            $table->foreignId('store_id')->constrained('stores')->cascadeOnDelete();
            $table->string('title', 180);
            $table->string('code', 60)->index();
            $table->text('description')->nullable();
            $table->string('discount_type', 20)->default('percentage');
            $table->decimal('discount_value', 10, 2);
            $table->decimal('min_order_amount', 10, 2)->default(0);
            $table->decimal('max_discount', 10, 2)->nullable();
            $table->text('terms')->nullable();
            $table->text('affiliate_url')->nullable();
            $table->boolean('is_verified')->default(false)->index();
            $table->string('verification_status', 30)->default('pending')->index();
            $table->timestamp('verified_at')->nullable();
            $table->unsignedInteger('success_count')->default(0);
            $table->unsignedInteger('failure_count')->default(0);
            $table->timestamp('starts_at')->nullable();
            $table->timestamp('expires_at')->nullable()->index();
            $table->boolean('is_active')->default(true)->index();
            $table->boolean('is_featured')->default(false)->index();
            $table->timestamps();

            $table->unique(['store_id', 'code']);
        });

        Schema::create('deals', function (Blueprint $table) {
            $table->id();
            $table->foreignId('product_id')->constrained('products')->cascadeOnDelete();
            $table->foreignId('store_id')->constrained('stores')->cascadeOnDelete();
            $table->string('title', 200);
            $table->string('slug', 220)->unique();
            $table->text('description')->nullable();
            $table->decimal('deal_price', 12, 2);
            $table->decimal('original_price', 12, 2);
            $table->unsignedTinyInteger('discount_percentage')->default(0)->index();
            $table->string('deal_type', 40)->default('trending')->index();
            $table->string('badge_text', 60)->nullable();
            $table->text('deal_url')->nullable();
            $table->string('status', 30)->default('approved')->index();
            $table->boolean('is_featured')->default(false)->index();
            $table->timestamp('starts_at')->nullable();
            $table->timestamp('expires_at')->nullable()->index();
            $table->unsignedInteger('views_count')->default(0);
            $table->unsignedInteger('clicks_count')->default(0);
            $table->timestamps();
        });

        Schema::create('deal_categories', function (Blueprint $table) {
            $table->id();
            $table->foreignId('deal_id')->constrained('deals')->cascadeOnDelete();
            $table->foreignId('category_id')->constrained('categories')->cascadeOnDelete();
            $table->timestamps();

            $table->unique(['deal_id', 'category_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('deal_categories');
        Schema::dropIfExists('deals');
        Schema::dropIfExists('coupons');
    }
};
