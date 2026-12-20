<?php

namespace Database\Seeders;

use App\Enums\OrganizationStatus;
use App\Enums\SubscriptionPlanName;
use App\Enums\TicketPriority;
use App\Enums\TicketStatus;
use App\Enums\UserRole;
use App\Models\Department;
use App\Models\KnowledgeBaseArticle;
use App\Models\Organization;
use App\Models\SlaConfiguration;
use App\Models\Subscription;
use App\Models\SubscriptionPlan;
use App\Models\Ticket;
use App\Models\TicketHistory;
use App\Models\TicketMessage;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

/**
 * Seeds two fully independent organizations so tenant isolation and every
 * role's permissions can be verified end-to-end (section 22): each
 * organization has its own admin, agents, clients, departments, and
 * tickets, and none of it should ever be visible across organizations.
 */
class OrganizationSeeder extends Seeder
{
    public function run(): void
    {
        $this->seedOrganization(
            name: 'Acme Corp',
            slug: 'acme-corp',
            plan: SubscriptionPlanName::PRO,
            adminEmail: 'admin@acme.test',
        );

        $this->seedOrganization(
            name: 'Globex Inc',
            slug: 'globex-inc',
            plan: SubscriptionPlanName::FREE,
            adminEmail: 'admin@globex.test',
        );
    }

    private function seedOrganization(string $name, string $slug, SubscriptionPlanName $plan, string $adminEmail): void
    {
        $organization = Organization::create([
            'name' => $name,
            'slug' => $slug,
            'status' => OrganizationStatus::ACTIVE,
            'contact_email' => "contact@{$slug}.test",
        ]);

        $planModel = SubscriptionPlan::where('name', $plan)->first();
        Subscription::create([
            'organization_id' => $organization->id,
            'subscription_plan_id' => $planModel->id,
            'status' => 'active',
            'starts_at' => now()->subMonths(2),
            'current_period_started_at' => now()->startOfMonth(),
        ]);

        $admin = User::create([
            'organization_id' => $organization->id,
            'name' => 'Company Admin',
            'email' => $adminEmail,
            'password' => Hash::make('password'),
            'role' => UserRole::COMPANY_ADMIN,
            'email_verified_at' => now(),
        ]);

        $departments = collect([
            ['name' => 'Technical Support', 'slug' => 'technical-support', 'categories' => ['technical_support', 'service_problems']],
            ['name' => 'Billing', 'slug' => 'billing', 'categories' => ['billing']],
            ['name' => 'General', 'slug' => 'general', 'categories' => ['account_issues', 'general_inquiry', 'other']],
        ])->map(fn ($d) => Department::create($d + ['organization_id' => $organization->id]));

        // Default SLA rules per priority.
        foreach ([
            ['priority' => 'urgent', 'response_minutes' => 15, 'resolution_minutes' => 120],
            ['priority' => 'high', 'response_minutes' => 60, 'resolution_minutes' => 480],
            ['priority' => 'medium', 'response_minutes' => 240, 'resolution_minutes' => 1440],
            ['priority' => 'low', 'response_minutes' => 480, 'resolution_minutes' => 4320],
        ] as $sla) {
            SlaConfiguration::create($sla + ['organization_id' => $organization->id, 'auto_escalate' => true]);
        }

        $agents = collect();
        foreach ([
            ['name' => 'Alice Agent', 'email' => "alice@{$slug}.test", 'dept' => 0, 'spec' => ['technical_support', 'service_problems']],
            ['name' => 'Bob Agent', 'email' => "bob@{$slug}.test", 'dept' => 1, 'spec' => ['billing']],
            ['name' => 'Carol Agent', 'email' => "carol@{$slug}.test", 'dept' => 2, 'spec' => []],
        ] as $a) {
            $agent = User::create([
                'organization_id' => $organization->id,
                'name' => $a['name'],
                'email' => $a['email'],
                'password' => Hash::make('password'),
                'role' => UserRole::SUPPORT_AGENT,
                'specializations' => $a['spec'],
                'is_available' => true,
                'max_concurrent_tickets' => 15,
                'email_verified_at' => now(),
            ]);
            $agent->departments()->attach($departments[$a['dept']]->id);
            $agents->push($agent);
        }

        $clients = collect();
        foreach (range(1, 4) as $i) {
            $clients->push(User::create([
                'organization_id' => $organization->id,
                'name' => "Client {$i}",
                'email' => "client{$i}@{$slug}.test",
                'password' => Hash::make('password'),
                'role' => UserRole::CLIENT,
                'email_verified_at' => now(),
            ]));
        }

        KnowledgeBaseArticle::create([
            'organization_id' => $organization->id,
            'author_id' => $admin->id,
            'title' => 'How to reset your password',
            'slug' => 'how-to-reset-your-password',
            'category' => 'account_issues',
            'content' => 'To reset your password, click "Forgot password" on the login screen and follow the emailed link.',
            'excerpt' => 'Steps to reset a forgotten account password.',
            'is_published' => true,
            'published_at' => now(),
        ]);

        KnowledgeBaseArticle::create([
            'organization_id' => $organization->id,
            'author_id' => $admin->id,
            'title' => 'Understanding your invoice',
            'slug' => 'understanding-your-invoice',
            'category' => 'billing',
            'content' => 'Your monthly invoice includes your subscription plan fee plus any usage-based overage charges.',
            'excerpt' => 'A breakdown of invoice line items.',
            'is_published' => true,
            'published_at' => now(),
        ]);

        // Sample tickets covering every status/priority combination used in tests.
        $samples = [
            ['title' => 'Cannot log into my account', 'category' => 'account_issues', 'priority' => TicketPriority::HIGH, 'status' => TicketStatus::OPEN, 'agent' => 2],
            ['title' => 'App crashes on checkout', 'category' => 'technical_support', 'priority' => TicketPriority::URGENT, 'status' => TicketStatus::IN_PROGRESS, 'agent' => 0],
            ['title' => 'Overcharged on last invoice', 'category' => 'billing', 'priority' => TicketPriority::MEDIUM, 'status' => TicketStatus::RESOLVED, 'agent' => 1],
            ['title' => 'Feature request: dark mode', 'category' => 'general_inquiry', 'priority' => TicketPriority::LOW, 'status' => TicketStatus::NEW, 'agent' => null],
        ];

        foreach ($samples as $i => $s) {
            $client = $clients[$i % $clients->count()];

            $ticket = Ticket::create([
                'organization_id' => $organization->id,
                'client_id' => $client->id,
                'department_id' => $departments->first(fn ($d) => $d->handlesCategory($s['category']))?->id,
                'assigned_agent_id' => $s['agent'] !== null ? $agents[$s['agent']]->id : null,
                'reference' => 'HD-'.str_pad((string) $organization->id, 3, '0', STR_PAD_LEFT).'-'.str_pad((string) ($i + 1), 5, '0', STR_PAD_LEFT),
                'title' => $s['title'],
                'description' => "Detailed description for: {$s['title']}",
                'category' => $s['category'],
                'priority' => $s['priority'],
                'status' => $s['status'],
                'ai_classified' => false,
                'resolved_at' => $s['status'] === TicketStatus::RESOLVED ? now()->subDay() : null,
            ]);

            TicketMessage::create([
                'organization_id' => $organization->id,
                'ticket_id' => $ticket->id,
                'author_id' => $client->id,
                'body' => $ticket->description,
            ]);

            if ($ticket->assigned_agent_id) {
                TicketMessage::create([
                    'organization_id' => $organization->id,
                    'ticket_id' => $ticket->id,
                    'author_id' => $ticket->assigned_agent_id,
                    'body' => "Thanks for reaching out, we're looking into this now.",
                ]);

                TicketMessage::create([
                    'organization_id' => $organization->id,
                    'ticket_id' => $ticket->id,
                    'author_id' => $ticket->assigned_agent_id,
                    'body' => 'Internal note: checked logs, escalation may be required.',
                    'is_internal_note' => true,
                ]);
            }

            TicketHistory::create([
                'organization_id' => $organization->id,
                'ticket_id' => $ticket->id,
                'actor_id' => $client->id,
                'event' => 'created',
            ]);
        }

        $this->command?->info("Seeded organization \"{$name}\" ({$slug}) — admin: {$adminEmail} / password: password");
    }
}
