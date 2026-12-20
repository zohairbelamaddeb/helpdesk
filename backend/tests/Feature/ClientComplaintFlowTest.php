<?php

use App\Models\TicketMessage;
use App\Models\User;
use AppModels\Organization;
use AppModels\Ticket;

it('lets a client create, follow and reply to only their own complaint', function () {
    $organization = Organization::factory()->create();
    $client = User::factory()->for($organization)->create();
    $otherClient = User::factory()->for($organization)->create();

    $created = $this->actingAs($client)->postJson('/api/v1/tickets', [
        'title' => 'Cannot access my account',
        'description' => 'The password reset link does not work for me.',
        'category' => 'account_issues',
        'priority' => 'high',
    ]);

    $created->assertCreated()
        ->assertJsonPath('data.title', 'Cannot access my account')
        ->assertJsonPath('data.status', 'new');

    $ticketId = $created->json('data.id');
    $ticket = Ticket::findOrFail($ticketId);
    expect($ticket->organization_id)->toBe($organization->id)
        ->and($ticket->client_id)->toBe($client->id);

    $this->actingAs($client)
        ->getJson('/api/v1/tickets')
        ->assertOk()
        ->assertJsonFragment(['id' => $ticketId]);

    $this->actingAs($otherClient)
        ->getJson("/api/v1/tickets/{$ticketId}")
        ->assertForbidden();

    $this->actingAs($client)
        ->postJson("/api/v1/tickets/{$ticketId}/messages", [
            'body' => 'Here is some more information about the issue.',
        ])
        ->assertCreated()
        ->assertJsonPath('data.body', 'Here is some more information about the issue.');

    TicketMessage::create([
        'organization_id' => $organization->id,
        'ticket_id' => $ticketId,
        'author_id' => $client->id,
        'body' => 'Private staff note',
        'is_internal_note' => true,
    ]);

    $this->actingAs($client)
        ->getJson("/api/v1/tickets/{$ticketId}/messages")
        ->assertOk()
        ->assertJsonFragment(['body' => 'Here is some more information about the issue.'])
        ->assertJsonMissing(['body' => 'Private staff note']);
});
