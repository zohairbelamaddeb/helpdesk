<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sla_configurations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained()->cascadeOnDelete();
            $table->string('priority'); // TicketPriority
            $table->unsignedInteger('response_minutes'); // time to first response
            $table->unsignedInteger('resolution_minutes'); // time to resolution
            $table->boolean('auto_escalate')->default(true);
            $table->timestamps();

            $table->unique(['organization_id', 'priority']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sla_configurations');
    }
};
