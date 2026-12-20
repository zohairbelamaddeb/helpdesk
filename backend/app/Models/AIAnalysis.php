<?php

namespace App\Models;

use App\Enums\AIAnalysisType;
use App\Models\Concerns\BelongsToOrganization;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AIAnalysis extends Model
{
    use BelongsToOrganization, HasFactory;

    protected $table = 'ai_analyses';

    protected $fillable = [
        'organization_id', 'ticket_id', 'ticket_message_id', 'requested_by',
        'type', 'provider', 'model', 'input_summary', 'result', 'confidence',
        'is_overridden', 'override_value', 'overridden_by',
    ];

    protected $casts = [
        'type' => AIAnalysisType::class,
        'input_summary' => 'array',
        'result' => 'array',
        'override_value' => 'array',
        'is_overridden' => 'boolean',
        'confidence' => 'float',
    ];

    public function ticket(): BelongsTo
    {
        return $this->belongsTo(Ticket::class);
    }
}
