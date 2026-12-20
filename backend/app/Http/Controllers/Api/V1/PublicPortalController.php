<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Organization;

class PublicPortalController extends Controller
{
    /**
     * Expose only the brand identity required by a company's public support
     * portal. Tickets, contacts and settings remain tenant-protected.
     */
    public function show(string $slug)
    {
        $organization = Organization::query()
            ->where('slug', $slug)
            ->where('status', 'active')
            ->firstOrFail();

        return $this->success([
            'id' => $organization->id,
            'name' => $organization->name,
            'slug' => $organization->slug,
            'logo_path' => $organization->logo_path,
        ]);
    }
}
