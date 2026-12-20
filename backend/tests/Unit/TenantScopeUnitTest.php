<?php

use App\Models\Organization;
use App\Models\Ticket;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

it('applies no tenant filter for a super admin', function () {
    $orgA = Organization::factory()->create();
    $orgB = Organization::factory()->create();
    Ticket::factory()->for($orgA, 'organization')->create();
    Ticket::factory()->for($orgB, 'organization')->create();

    $superAdmin = User::factory()->superAdmin()->create();

    $this->actingAs($superAdmin);

    expect(Ticket::count())->toBe(2);
});

it('scopes queries to the authenticated users organization only', function () {
    $orgA = Organization::factory()->create();
    $orgB = Organization::factory()->create();
    Ticket::factory()->for($orgA, 'organization')->create();
    Ticket::factory()->for($orgB, 'organization')->create();

    $clientA = User::factory()->for($orgA)->create();
    $this->actingAs($clientA);

    expect(Ticket::count())->toBe(1);
});
