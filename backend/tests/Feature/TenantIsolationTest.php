<?php

use App\Models\Organization;
use App\Models\Ticket;
use App\Models\User;

it('never lets one organization see another organization tickets', function () {
    $orgA = Organization::factory()->create();
    $orgB = Organization::factory()->create();

    $clientA = User::factory()->for($orgA)->create();
    $clientB = User::factory()->for($orgB)->create();

    $ticketA = Ticket::factory()->for($orgA, 'organization')->create(['client_id' => $clientA->id]);
    $ticketB = Ticket::factory()->for($orgB, 'organization')->create(['client_id' => $clientB->id]);

    $this->actingAs($clientA)
        ->getJson('/api/v1/tickets')
        ->assertOk()
        ->assertJsonMissing(['id' => $ticketB->id]);

    // Direct access to another org's ticket must 404 (hidden by the global scope),
    // never leak a 403 that would confirm it exists.
    $this->actingAs($clientA)
        ->getJson("/api/v1/tickets/{$ticketB->id}")
        ->assertStatus(404);
});

it('prevents a client from reading another clients ticket within the same organization', function () {
    $org = Organization::factory()->create();
    $clientA = User::factory()->for($org)->create();
    $clientB = User::factory()->for($org)->create();

    $ticketB = Ticket::factory()->for($org, 'organization')->create(['client_id' => $clientB->id]);

    $this->actingAs($clientA)
        ->getJson("/api/v1/tickets/{$ticketB->id}")
        ->assertStatus(403);
});

it('cannot be tricked into writing to another organization via a spoofed organization_id', function () {
    $orgA = Organization::factory()->create();
    $orgB = Organization::factory()->create();
    $clientA = User::factory()->for($orgA)->create();

    $this->actingAs($clientA)->postJson('/api/v1/tickets', [
        'title' => 'Spoof attempt',
        'description' => 'trying to attach to another org',
        'organization_id' => $orgB->id, // must be ignored entirely
    ])->assertCreated();

    expect(Ticket::withoutGlobalScopes()->where('title', 'Spoof attempt')->first()->organization_id)
        ->toBe($orgA->id);
});
