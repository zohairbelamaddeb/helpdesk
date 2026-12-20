<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // One row per resolved ticket that has been indexed for semantic recall.
        Schema::create('ai_resolution_memories', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained()->cascadeOnDelete();
            $table->foreignId('ticket_id')->constrained()->cascadeOnDelete();
            $table->string('category')->nullable();
            $table->text('problem_summary'); // AI-generated, sanitized summary of the problem
            $table->text('solution_summary'); // AI-generated, sanitized summary of the resolution
            $table->timestamps();

            $table->unique('ticket_id');
            $table->index(['organization_id', 'category']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ai_resolution_memories');
    }
};
