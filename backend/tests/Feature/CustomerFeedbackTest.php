<?php

use App\Enums\TicketStatus;
use App\Models\Organization;
use App\Models\Ticket;
use App\Models\User;

it('allows a client to rate a resolved ticket once', function () {
    $org = Organization::factory()->create();
    $client = User::factory()->for($org)->create();
    $ticket = Ticket::factory()->for($org, 'organization')->create(['client_id' => $client->id, 'status' => TicketStatus::RESOLVED]);

    $this->actingAs($client)
        ->postJson("/api/v1/tickets/{$ticket->id}/feedback", ['rating' => 5, 'comment' => 'Great support!'])
        ->assertCreated();

    $this->actingAs($client)
        ->postJson("/api/v1/tickets/{$ticket->id}/feedback", ['rating' => 3])
        ->assertStatus(409);
});

it('prevents rating a ticket that is not resolved', function () {
    $org = Organization::factory()->create();
    $client = User::factory()->for($org)->create();
    $ticket = Ticket::factory()->for($org, 'organization')->create(['client_id' => $client->id, 'status' => TicketStatus::OPEN]);

    $this->actingAs($client)
        ->postJson("/api/v1/tickets/{$ticket->id}/feedback", ['rating' => 5])
        ->assertStatus(403);
});
