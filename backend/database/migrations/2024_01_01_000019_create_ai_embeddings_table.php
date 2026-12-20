<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Generic embedding store. embeddable_type/id lets us embed tickets,
        // resolution memories, and KB articles with the same table.
        // Vectors are stored as JSON arrays of floats; similarity is computed
        // in PHP (cosine similarity) over a pre-filtered, tenant-scoped subset
        // -- a pragmatic MySQL-only strategy that avoids a separate vector DB
        // while keeping result sets small per organization.
        Schema::create('ai_embeddings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained()->cascadeOnDelete();
            $table->string('embeddable_type'); // e.g. App\Models\AIResolutionMemory, App\Models\KnowledgeBaseArticle
            $table->unsignedBigInteger('embeddable_id');
            $table->string('provider');
            $table->string('model');
            $table->unsignedInteger('dimensions');
            $table->json('vector'); // array<float>
            $table->timestamps();

            $table->unique(['embeddable_type', 'embeddable_id'], 'ai_embeddings_embeddable_unique');
            $table->index(['organization_id', 'embeddable_type']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ai_embeddings');
    }
};
