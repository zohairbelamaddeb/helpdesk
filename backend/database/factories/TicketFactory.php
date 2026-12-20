<?php

namespace Database\Factories;

use App\Enums\TicketPriority;
use App\Enums\TicketStatus;
use App\Models\Organization;
use App\Models\Ticket;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class TicketFactory extends Factory
{
    protected $model = Ticket::class;

    public function definition(): array
    {
        return [
            'organization_id' => Organization::factory(),
            'client_id' => User::factory(),
            'reference' => 'HD-'.$this->faker->unique()->numerify('###-#####'),
            'title' => $this->faker->sentence(6),
            'description' => $this->faker->paragraph(),
            'category' => $this->faker->randomElement(config('ai.categories')),
            'priority' => TicketPriority::MEDIUM,
            'status' => TicketStatus::NEW,
        ];
    }
}
