<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('price_alerts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('product_id')->constrained('products')->cascadeOnDelete();
            $table->decimal('target_price', 12, 2);
            $table->unsignedTinyInteger('drop_percentage_threshold')->nullable();
            $table->boolean('notify_email')->default(true);
            $table->boolean('notify_push')->default(true);
            $table->boolean('is_active')->default(true)->index();
            $table->timestamp('last_triggered_at')->nullable();
            $table->unsignedInteger('trigger_count')->default(0);
            $table->timestamps();

            $table->unique(['user_id', 'product_id']);
        });

        Schema::create('price_alert_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('price_alert_id')->constrained('price_alerts')->cascadeOnDelete();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('product_id')->constrained('products')->cascadeOnDelete();
            $table->decimal('triggered_price', 12, 2);
            $table->decimal('previous_price', 12, 2)->nullable();
            $table->string('channel', 40)->default('database');
            $table->string('status', 30)->default('sent')->index();
            $table->string('idempotency_key', 120)->unique();
            $table->text('error_message')->nullable();
            $table->timestamp('sent_at')->nullable();
            $table->timestamps();
        });

        Schema::create('wishlists', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->string('name', 100)->default('My Wishlist');
            $table->boolean('is_default')->default(true);
            $table->timestamps();
        });

        Schema::create('wishlist_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('wishlist_id')->constrained('wishlists')->cascadeOnDelete();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('product_id')->constrained('products')->cascadeOnDelete();
            $table->decimal('added_price', 12, 2);
            $table->string('notes')->nullable();
            $table->timestamps();

            $table->unique(['wishlist_id', 'product_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('wishlist_items');
        Schema::dropIfExists('wishlists');
        Schema::dropIfExists('price_alert_logs');
        Schema::dropIfExists('price_alerts');
    }
};
