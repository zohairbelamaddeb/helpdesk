<?php

namespace App\Models;

use App\Models\Concerns\BelongsToOrganization;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphOne;

class AIResolutionMemory extends Model
{
    use BelongsToOrganization, HasFactory;

    protected $table = 'ai_resolution_memories';

    protected $fillable = [
        'organization_id', 'ticket_id', 'category', 'problem_summary', 'solution_summary',
    ];

    public function ticket(): BelongsTo
    {
        return $this->belongsTo(Ticket::class);
    }

    public function embedding(): MorphOne
    {
        return $this->morphOne(AIEmbedding::class, 'embeddable', 'embeddable_type', 'embeddable_id');
    }
}
