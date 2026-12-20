<?php

namespace App\Models;

use App\Models\Concerns\BelongsToOrganization;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class AIUsageLog extends Model
{
    use BelongsToOrganization, HasFactory;

    protected $table = 'ai_usage_logs';

    protected $fillable = [
        'organization_id', 'user_id', 'feature', 'provider', 'model',
        'prompt_tokens', 'completion_tokens', 'total_tokens', 'latency_ms',
        'success', 'error_message',
    ];

    protected $casts = [
        'success' => 'boolean',
    ];
}
