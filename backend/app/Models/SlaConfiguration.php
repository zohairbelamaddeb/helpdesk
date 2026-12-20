<?php

namespace App\Models;

use App\Enums\TicketPriority;
use App\Models\Concerns\BelongsToOrganization;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SlaConfiguration extends Model
{
    use BelongsToOrganization, HasFactory;

    protected $table = 'sla_configurations';

    protected $fillable = [
        'organization_id', 'priority', 'response_minutes', 'resolution_minutes', 'auto_escalate',
    ];

    protected $casts = [
        'priority' => TicketPriority::class,
        'auto_escalate' => 'boolean',
    ];
}
