<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TicketResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'reference' => $this->reference,
            'title' => $this->title,
            'description' => $this->description,
            'category' => $this->category,
            'priority' => $this->priority->value,
            'status' => $this->status->value,
            'client' => new UserResource($this->whenLoaded('client')),
            'assigned_agent' => new UserResource($this->whenLoaded('assignedAgent')),
            'department' => new DepartmentResource($this->whenLoaded('department')),
            'ai_classified' => $this->ai_classified,
            'response_due_at' => $this->response_due_at,
            'resolution_due_at' => $this->resolution_due_at,
            'is_overdue' => $this->isOverdue(),
            'resolved_at' => $this->resolved_at,
            'closed_at' => $this->closed_at,
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
