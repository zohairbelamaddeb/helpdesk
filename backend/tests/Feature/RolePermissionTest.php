<?php

use App\Enums\OrganizationStatus;
use App\Models\Department;
use App\Models\Organization;
use App\Models\Ticket;
use App\Models\TicketMessage;
use App\Models\User;

it('forbids a client from assigning tickets', function () {
    $org = Organization::factory()->create();
    $client = User::factory()->for($org)->create();
    $agent = User::factory()->for($org)->supportAgent()->create();
    $ticket = Ticket::factory()->for($org, 'organization')->create(['client_id' => $client->id]);

    $this->actingAs($client)
        ->postJson("/api/v1/tickets/{$ticket->id}/assign", ['agent_id' => $agent->id])
        ->assertStatus(403);
});

it('forbids a support agent from deleting a ticket', function () {
    $org = Organization::factory()->create();
    $agent = User::factory()->for($org)->supportAgent()->create();
    $ticket = Ticket::factory()->for($org, 'organization')->create(['assigned_agent_id' => $agent->id]);

    $this->actingAs($agent)
        ->deleteJson("/api/v1/tickets/{$ticket->id}")
        ->assertStatus(403);
});

it('never exposes internal notes to the client', function () {
    $org = Organization::factory()->create();
    $client = User::factory()->for($org)->create();
    $agent = User::factory()->for($org)->supportAgent()->create();
    $ticket = Ticket::factory()->for($org, 'organization')->create(['client_id' => $client->id, 'assigned_agent_id' => $agent->id]);

    TicketMessage::create([
        'organization_id' => $org->id,
        'ticket_id' => $ticket->id,
        'author_id' => $agent->id,
        'body' => 'Internal: escalate to engineering',
        'is_internal_note' => true,
    ]);

    $response = $this->actingAs($client)->getJson("/api/v1/tickets/{$ticket->id}/messages");

    $response->assertOk();
    expect($response->json('data'))->toHaveCount(0);
});

it('blocks access for a suspended organization', function () {
    $org = Organization::factory()->create(['status' => OrganizationStatus::SUSPENDED]);
    $admin = User::factory()->for($org)->companyAdmin()->create();

    $this->actingAs($admin)->getJson('/api/v1/tickets')->assertStatus(403);
});

it('gives only the oldest active support agent temporary admin access when no active admin exists', function () {
    $org = Organization::factory()->create();
    $firstAgent = User::factory()->for($org)->supportAgent()->create();
    User::factory()->for($org)->supportAgent()->create();

    $this->actingAs($firstAgent)->getJson('/api/v1/users')->assertOk();

    $otherAgent = User::where('organization_id', $org->id)
        ->where('role', 'support_agent')
        ->where('id', '!=', $firstAgent->id)
        ->firstOrFail();
    $this->actingAs($otherAgent)->getJson('/api/v1/users')->assertForbidden();

    User::factory()->for($org)->companyAdmin()->create();
    $this->actingAs($firstAgent)->getJson('/api/v1/users')->assertForbidden();
});

it('logs the acting support agent into the temporary admin workspace', function () {
    $org = Organization::factory()->create(['slug' => 'agent-workspace']);
    $actingAgent = User::factory()->for($org)->supportAgent()->create([
        'email' => 'acting-agent@example.test',
        'password' => bcrypt('secret123'),
    ]);
    User::factory()->for($org)->supportAgent()->create();

    $this->postJson('/api/v1/auth/login', [
        'organization_slug' => $org->slug,
        'email' => $actingAgent->email,
        'password' => 'secret123',
    ])
        ->assertOk()
        ->assertJsonPath('data.user.role', 'support_agent')
        ->assertJsonPath('data.user.is_acting_admin', true);
});

it('prevents the only acting admin from deactivating their own account', function () {
    $org = Organization::factory()->create();
    $onlyAgent = User::factory()->for($org)->supportAgent()->create();

    $this->actingAs($onlyAgent)
        ->putJson("/api/v1/users/{$onlyAgent->id}", ['is_active' => false])
        ->assertUnprocessable();

    expect($onlyAgent->fresh()->is_active)->toBeTrue();
});

it('returns department assignments with organization users', function () {
    $organization = Organization::factory()->create();
    $admin = User::factory()->for($organization)->companyAdmin()->create();
    $agent = User::factory()->for($organization)->supportAgent()->create();
    $department = Department::create([
        'organization_id' => $organization->id,
        'name' => 'Billing',
        'slug' => 'billing',
        'categories' => ['billing'],
        'is_active' => true,
    ]);
    $agent->departments()->attach($department);

    $this->actingAs($admin)
        ->getJson('/api/v1/users')
        ->assertOk()
        ->assertJsonFragment(['id' => $department->id, 'name' => 'Billing']);
});
