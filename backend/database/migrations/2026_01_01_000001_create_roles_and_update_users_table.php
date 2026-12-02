<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('roles', function (Blueprint $table) {
            $table->id();
            $table->string('name', 60);
            $table->string('slug', 60)->unique();
            $table->string('description')->nullable();
            $table->json('permissions')->nullable();
            $table->timestamps();
        });

        Schema::table('users', function (Blueprint $table) {
            $table->foreignId('role_id')->nullable()->after('id')->constrained('roles')->nullOnDelete();
            $table->string('phone', 30)->nullable()->after('email');
            $table->string('avatar_url')->nullable()->after('phone');
            $table->string('google_id')->nullable()->unique()->after('avatar_url');
            $table->string('status', 20)->default('active')->index()->after('google_id');
            $table->json('notification_preferences')->nullable()->after('status');
            $table->string('fcm_token')->nullable()->after('notification_preferences');
            $table->timestamp('last_login_at')->nullable()->after('fcm_token');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropConstrainedForeignId('role_id');
            $table->dropColumn([
                'phone',
                'avatar_url',
                'google_id',
                'status',
                'notification_preferences',
                'fcm_token',
                'last_login_at',
            ]);
        });

        Schema::dropIfExists('roles');
    }
};
