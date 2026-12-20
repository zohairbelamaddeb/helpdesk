<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('users', function (Blueprint $table) {
            $table->id();
            // Nullable: Super Admin has no organization.
            $table->foreignId('organization_id')->nullable()
                ->constrained('organizations')->nullOnDelete();
            $table->string('name');
            $table->string('email');
            $table->timestamp('email_verified_at')->nullable();
            $table->string('password');
            $table->string('role'); // UserRole enum value
            $table->string('avatar_path')->nullable();
            $table->string('phone')->nullable();
            $table->boolean('is_active')->default(true);
            // Support-agent specific workload fields
            $table->json('specializations')->nullable(); // category keys the agent can handle
            $table->boolean('is_available')->default(true);
            $table->unsignedInteger('max_concurrent_tickets')->default(10);
            $table->rememberToken();
            $table->timestamps();
            $table->softDeletes();

            // Email must be unique PER organization, not globally,
            // so a person can be a client of several companies,
            // while still letting the Super Admin have a single global account.
            $table->unique(['organization_id', 'email']);
            $table->index(['organization_id', 'role']);
            $table->index(['organization_id', 'is_active']);
        });

        Schema::create('password_reset_tokens', function (Blueprint $table) {
            $table->string('email')->primary();
            $table->string('token');
            $table->timestamp('created_at')->nullable();
        });

        Schema::create('sessions', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->foreignId('user_id')->nullable()->index();
            $table->string('ip_address', 45)->nullable();
            $table->text('user_agent')->nullable();
            $table->longText('payload');
            $table->integer('last_activity')->index();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sessions');
        Schema::dropIfExists('password_reset_tokens');
        Schema::dropIfExists('users');
    }
};
