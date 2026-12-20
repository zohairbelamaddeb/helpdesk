<?php

use App\Models\AIAnalysis;
use App\Models\Organization;
use App\Models\Ticket;
use App\Models\User;
use App\Services\AI\AIProviderInterface;
use App\Services\AI\DTO\AIChatResponse;

it('fails gracefully with a clear message when no AI API key is configured', function () {
    $org = Organization::factory()->create();
    $admin = User::factory()->for($org)->companyAdmin()->create();
    $ticket = Ticket::factory()->for($org, 'organization')->create(['category' => null]);

    // Default test env has AI_API_KEY empty -> real OpenAICompatibleProvider
    // is bound and must reject with a clear, non-fabricated error.
    $response = $this->actingAs($admin)
        ->postJson("/api/v1/ai/tickets/{$ticket->id}/classify");

    $response->assertStatus(503);
    expect($response->json('message'))->toContain('not configured');
});

it('classifies a ticket using a mocked AI provider and stores the analysis', function () {
    $org = Organization::factory()->create();
    $admin = User::factory()->for($org)->companyAdmin()->create();
    $ticket = Ticket::factory()->for($org, 'organization')->create(['category' => null]);

    $fake = Mockery::mock(AIProviderInterface::class);
    $fake->shouldReceive('isConfigured')->andReturn(true);
    $fake->shouldReceive('chatJson')->once()->andReturn(new AIChatResponse(
        content: json_encode(['category' => 'billing', 'confidence' => 0.92, 'suggested_department' => null, 'reasoning' => 'Mentions invoice']),
        provider: 'openai_compatible',
        model: 'gpt-4o-mini',
        promptTokens: 50,
        completionTokens: 20,
        totalTokens: 70,
        latencyMs: 120,
    ));
    $this->app->instance(AIProviderInterface::class, $fake);

    $response = $this->actingAs($admin)
        ->postJson("/api/v1/ai/tickets/{$ticket->id}/classify");

    $response->assertOk()->assertJsonPath('data.category', 'billing');

    expect(AIAnalysis::where('ticket_id', $ticket->id)->exists())->toBeTrue();
});

it('rejects an out-of-enum category returned by the AI provider instead of trusting it blindly', function () {
    $org = Organization::factory()->create();
    $admin = User::factory()->for($org)->companyAdmin()->create();
    $ticket = Ticket::factory()->for($org, 'organization')->create(['category' => null]);

    $fake = Mockery::mock(AIProviderInterface::class);
    $fake->shouldReceive('isConfigured')->andReturn(true);
    $fake->shouldReceive('chatJson')->once()->andReturn(new AIChatResponse(
        content: json_encode(['category' => 'not_a_real_category', 'confidence' => 1.5]),
        provider: 'openai_compatible',
        model: 'gpt-4o-mini',
    ));
    $this->app->instance(AIProviderInterface::class, $fake);

    $response = $this->actingAs($admin)->postJson("/api/v1/ai/tickets/{$ticket->id}/classify");

    $response->assertOk()
        ->assertJsonPath('data.category', 'other'); // falls back safely

    expect((float) $response->json('data.confidence'))->toBe(1.0); // clamped to [0,1]
});

it('never sends an AI reply suggestion automatically -- it only returns a draft', function () {
    $org = Organization::factory()->create();
    $agent = User::factory()->for($org)->supportAgent()->create();
    $ticket = Ticket::factory()->for($org, 'organization')->create(['assigned_agent_id' => $agent->id]);

    $fake = Mockery::mock(AIProviderInterface::class);
    $fake->shouldReceive('isConfigured')->andReturn(true);
    $fake->shouldReceive('chat')->once()->andReturn(new AIChatResponse(
        content: 'Thanks for reaching out, here is a suggested resolution...',
        provider: 'openai_compatible',
        model: 'gpt-4o-mini',
    ));
    $this->app->instance(AIProviderInterface::class, $fake);

    $response = $this->actingAs($agent)->postJson("/api/v1/ai/tickets/{$ticket->id}/suggest-reply");

    $response->assertOk()->assertJsonStructure(['data' => ['suggestion']]);

    // No message was created on the ticket as a side effect of the suggestion.
    expect($ticket->messages()->count())->toBe(0);
});
