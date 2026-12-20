<?php

use App\Models\Organization;

it('serves only the public identity for an active company portal', function () {
    Organization::factory()->create([
        'name' => 'Mosaic Studio',
        'slug' => 'mosaic-studio',
        'logo_path' => 'organizations/12/logo/brand.png',
        'contact_email' => 'private@mosaic.test',
        'settings' => ['internal_note' => 'not public'],
    ]);

    $this->getJson('/api/v1/portal/mosaic-studio')
        ->assertOk()
        ->assertJsonPath('data.name', 'Mosaic Studio')
        ->assertJsonPath('data.slug', 'mosaic-studio')
        ->assertJsonPath('data.logo_path', 'organizations/12/logo/brand.png')
        ->assertJsonMissingPath('data.contact_email')
        ->assertJsonMissingPath('data.settings');
});

it('does not publish an inactive or unknown organization portal', function () {
    Organization::factory()->create([
        'slug' => 'suspended-company',
        'status' => 'suspended',
    ]);

    $this->getJson('/api/v1/portal/suspended-company')->assertNotFound();
    $this->getJson('/api/v1/portal/not-a-real-company')->assertNotFound();
});
