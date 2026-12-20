<?php

use App\Models\Organization;
use App\Models\User;
use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\URL;

it('registers a new organization with its first company admin', function () {
    Notification::fake();

    $response = $this->postJson('/api/v1/auth/register-organization', [
        'organization_name' => 'Test Co',
        'admin_name' => 'Jane Admin',
        'admin_email' => 'jane@testco.test',
        'password' => 'password123',
        'password_confirmation' => 'password123',
    ]);

    $response->assertCreated()
        ->assertJsonPath('success', true)
        ->assertJsonStructure(['data' => ['organization', 'user', 'token']]);

    expect(Organization::where('slug', 'test-co')->exists())->toBeTrue();
    $user = User::withoutGlobalScopes()->where('email', 'jane@testco.test')->first();

    expect($user->role->value)->toBe('company_admin');
    Notification::assertSentTo($user, VerifyEmail::class);
});

it('registers a client through the public registration route', function () {
    Notification::fake();
    $organization = Organization::factory()->create(['slug' => 'client-workspace']);

    $this->postJson('/api/v1/auth/register-client', [
        'organization_slug' => $organization->slug,
        'name' => 'New Client',
        'email' => 'new-client@example.test',
        'password' => 'password123',
        'password_confirmation' => 'password123',
    ])->assertCreated()
        ->assertJsonPath('success', true)
        ->assertJsonStructure(['data' => ['user', 'token']]);

    $user = User::withoutGlobalScopes()->where('email', 'new-client@example.test')->first();

    expect($user)->not->toBeNull();
    Notification::assertSentTo($user, VerifyEmail::class);
});

it('logs a user in with correct organization-scoped credentials', function () {
    $org = Organization::factory()->create(['slug' => 'acme']);
    $user = User::factory()->for($org)->create(['email' => 'a@acme.test', 'password' => Hash::make('secret123')]);

    $response = $this->postJson('/api/v1/auth/login', [
        'organization_slug' => 'acme',
        'email' => 'a@acme.test',
        'password' => 'secret123',
    ]);

    $response->assertOk()->assertJsonStructure(['data' => ['user', 'token']]);
});

it('rejects login with wrong password', function () {
    $org = Organization::factory()->create(['slug' => 'acme2']);
    User::factory()->for($org)->create(['email' => 'b@acme2.test', 'password' => Hash::make('secret123')]);

    $this->postJson('/api/v1/auth/login', [
        'organization_slug' => 'acme2',
        'email' => 'b@acme2.test',
        'password' => 'wrong-password',
    ])->assertStatus(422);
});

it('rejects an unauthenticated request to a protected endpoint', function () {
    $this->getJson('/api/v1/auth/me')->assertStatus(401);
});

it('verifies an email from a signed link without an authenticated session', function () {
    $user = User::factory()->create(['email_verified_at' => null]);
    $url = URL::temporarySignedRoute(
        'verification.verify',
        now()->addMinutes(30),
        ['id' => $user->id, 'hash' => sha1($user->getEmailForVerification())],
    );

    $this->get($url)
        ->assertRedirect(
            config('app.frontend_url')."/verify-email/{$user->id}/".sha1($user->getEmailForVerification()).'?verified=1'
        );

    expect($user->fresh()->hasVerifiedEmail())->toBeTrue();
});
