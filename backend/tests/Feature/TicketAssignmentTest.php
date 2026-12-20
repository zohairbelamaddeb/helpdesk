<?php

use App\Enums\TicketStatus;
use App\Models\Department;
use App\Models\Organization;
use App\Models\Ticket;
use App\Models\User;
use App\Services\TicketAssignmentService;

it('auto-assigns a new ticket to the least-loaded eligible agent', function () {
    $org = Organization::factory()->create();
    $dept = Department::create([
        'organization_id' => $org->id,
        'name' => 'Technical Support',
        'slug' => 'technical-support',
        'categories' => ['technical_support'],
    ]);

    $busyAgent = User::factory()->for($org)->supportAgent()->create(['max_concurrent_tickets' => 10]);
    $freeAgent = User::factory()->for($org)->supportAgent()->create(['max_concurrent_tickets' => 10]);
    $busyAgent->departments()->attach($dept->id);
    $freeAgent->departments()->attach($dept->id);

    // Give the busy agent 5 active tickets so the free agent should win.
    Ticket::factory()->count(5)->for($org, 'organization')->create([
        'assigned_agent_id' => $busyAgent->id,
        'status' => TicketStatus::OPEN,
    ]);

    $newTicket = Ticket::factory()->for($org, 'organization')->create([
        'category' => 'technical_support',
        'status' => TicketStatus::NEW,
        'assigned_agent_id' => null,
    ]);

    $assigned = app(TicketAssignmentService::class)->autoAssign($newTicket);

    expect($assigned)->toBeTrue();
    expect($newTicket->fresh()->assigned_agent_id)->toBe($freeAgent->id);
});

it('leaves a ticket in the unassigned queue when no eligible agent exists', function () {
    $org = Organization::factory()->create();

    $ticket = Ticket::factory()->for($org, 'organization')->create([
        'category' => 'billing',
        'status' => TicketStatus::NEW,
        'assigned_agent_id' => null,
    ]);

    $assigned = app(TicketAssignmentService::class)->autoAssign($ticket);

    expect($assigned)->toBeFalse();
    expect($ticket->fresh()->assigned_agent_id)->toBeNull();
});

it('does not assign tickets to an unavailable agent', function () {
    $org = Organization::factory()->create();
    $dept = Department::create([
        'organization_id' => $org->id,
        'name' => 'Billing',
        'slug' => 'billing',
        'categories' => ['billing'],
    ]);

    $agent = User::factory()->for($org)->supportAgent()->create(['is_available' => false]);
    $agent->departments()->attach($dept->id);

    $ticket = Ticket::factory()->for($org, 'organization')->create(['category' => 'billing', 'assigned_agent_id' => null]);

    $assigned = app(TicketAssignmentService::class)->autoAssign($ticket);

    expect($assigned)->toBeFalse();
});

it('lets an agent claim an unassigned ticket they can access', function () {
    $org = Organization::factory()->create();
    $agent = User::factory()->for($org)->supportAgent()->create();
    $ticket = Ticket::factory()->for($org, 'organization')->create([
        'category' => 'other',
        'status' => TicketStatus::NEW,
        'assigned_agent_id' => null,
        'department_id' => null,
    ]);

    $this->actingAs($agent)
        ->postJson("/api/v1/tickets/{$ticket->id}/claim")
        ->assertOk()
        ->assertJsonPath('data.assigned_agent.id', $agent->id);

    expect($ticket->fresh()->assigned_agent_id)->toBe($agent->id);
});

it('falls back to an eligible company agent when a routed department has no agent', function () {
    $org = Organization::factory()->create();
    $department = Department::create([
        'organization_id' => $org->id,
        'name' => 'Billing',
        'slug' => 'billing',
        'categories' => ['billing'],
    ]);
    $generalAgent = User::factory()->for($org)->supportAgent()->create();
    $ticket = Ticket::factory()->for($org, 'organization')->create([
        'category' => 'billing',
        'status' => TicketStatus::NEW,
        'assigned_agent_id' => null,
        'department_id' => null,
    ]);

    expect(app(TicketAssignmentService::class)->autoAssign($ticket))->toBeTrue();
    expect($ticket->fresh()->assigned_agent_id)->toBe($generalAgent->id);
    expect($ticket->fresh()->department_id)->toBe($department->id);
});
