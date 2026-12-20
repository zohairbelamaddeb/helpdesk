<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'organization_id' => $this->organization_id,
            'name' => $this->name,
            'email' => $this->email,
            // Some nested resources intentionally eager-load only public
            // author fields (for example `author:id,name`). A partial User
            // model has no role attribute, so keep this field nullable.
            'role' => $this->role?->value,
            'is_acting_admin' => $this->when(
                ! $request->user() || $request->user()->is($this->resource),
                fn () => $this->isActingCompanyAdmin(),
            ),
            'phone' => $this->phone,
            'is_active' => $this->is_active,
            'is_available' => $this->when($this->isSupportAgent(), $this->is_available),
            'specializations' => $this->when($this->isSupportAgent(), $this->specializations),
            'departments' => DepartmentResource::collection($this->whenLoaded('departments')),
            'active_tickets_count' => $this->when($this->isSupportAgent(), fn () => $this->activeAssignedTicketsCount()),
            'email_verified_at' => $this->email_verified_at,
            'created_at' => $this->created_at,
        ];
    }
}
