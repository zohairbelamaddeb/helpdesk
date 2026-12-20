<?php

namespace Database\Factories;

use App\Enums\UserRole;
use App\Models\Organization;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;

class UserFactory extends Factory
{
    protected $model = User::class;

    public function definition(): array
    {
        return [
            'organization_id' => Organization::factory(),
            'name' => $this->faker->name(),
            'email' => $this->faker->unique()->safeEmail(),
            'email_verified_at' => now(),
            'password' => Hash::make('password'),
            'role' => UserRole::CLIENT,
            'is_active' => true,
            'is_available' => true,
            'max_concurrent_tickets' => 10,
        ];
    }

    public function companyAdmin(): static
    {
        return $this->state(['role' => UserRole::COMPANY_ADMIN]);
    }

    public function supportAgent(): static
    {
        return $this->state(['role' => UserRole::SUPPORT_AGENT]);
    }

    public function superAdmin(): static
    {
        return $this->state(['organization_id' => null, 'role' => UserRole::SUPER_ADMIN]);
    }
}
