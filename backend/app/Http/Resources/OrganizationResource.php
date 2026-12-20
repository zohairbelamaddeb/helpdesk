<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class OrganizationResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'slug' => $this->slug,
            'logo_path' => $this->logo_path,
            'contact_email' => $this->contact_email,
            'status' => $this->status->value,
            'settings' => $this->settings,
            'created_at' => $this->created_at,
        ];
    }
}
