<?php

namespace Database\Seeders;

use App\Enums\OrganizationStatus;
use App\Enums\SubscriptionPlanName;
use App\Enums\TicketPriority;
use App\Enums\TicketStatus;
use App\Enums\UserRole;
use App\Models\CustomerFeedback;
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
use RuntimeException;

class DemoWorkspaceSeeder extends Seeder
{
    public function run(): void
    {
        if (! app()->environment(['local', 'testing'])) {
            throw new RuntimeException('Demo workspaces may only be seeded in local or testing environments.');
        }

        $plan = SubscriptionPlan::firstOrCreate(
            ['name' => SubscriptionPlanName::FREE],
            [
                'display_name' => 'Free',
                'max_agents' => 3,
                'monthly_ticket_limit' => 100,
                'features' => ['knowledge_base'],
                'price_monthly' => 0,
                'is_active' => true,
            ],
        );

        $organization = $this->organization('atlas-demo', 'Atlas Démo', $plan);
        $this->seedFullWorkspace($organization);

        $superAdmin = User::withoutGlobalScopes()->updateOrCreate(
            ['organization_id' => null, 'email' => 'superadmin@atlas-demo.test'],
            [
                'name' => 'Super Admin Démo',
                'password' => Hash::make('SuperAdminDemo2026!'),
                'role' => UserRole::SUPER_ADMIN,
                'is_active' => true,
                'email_verified_at' => now(),
            ],
        );

        $startup = $this->organization('agent-only-demo', 'Startup Agent Seul', $plan);
        $this->seedSingleAgentWorkspace($startup);

        $this->command?->info("Super Admin: {$superAdmin->email} / SuperAdminDemo2026!");
        $this->command?->info('Demo workspaces are ready: Atlas Démo and Startup Agent Seul.');
    }

    private function organization(string $slug, string $name, SubscriptionPlan $plan): Organization
    {
        $organization = Organization::updateOrCreate(
            ['slug' => $slug],
            ['name' => $name, 'status' => OrganizationStatus::ACTIVE],
        );

        Subscription::firstOrCreate(
            ['organization_id' => $organization->id],
            [
                'subscription_plan_id' => $plan->id,
                'status' => 'active',
                'starts_at' => now(),
                'current_period_started_at' => now()->startOfMonth(),
            ],
        );

        return $organization;
    }

    private function seedFullWorkspace(Organization $organization): void
    {
        $admin = $this->user($organization, 'admin@atlas-demo.test', 'Atlas Admin', UserRole::COMPANY_ADMIN, 'AdminDemo2026!');
        $sara = $this->user($organization, 'sara@atlas-demo.test', 'Sara Support', UserRole::SUPPORT_AGENT, 'AgentDemo2026!');
        $youssef = $this->user($organization, 'youssef@atlas-demo.test', 'Youssef Support', UserRole::SUPPORT_AGENT, 'AgentDemo2026!');
        $client = $this->user($organization, 'lina@atlas-demo.test', 'Lina Client', UserRole::CLIENT, 'ClientDemo2026!');

        $technical = $this->department($organization, 'support-technique', 'Support technique', ['technical_support', 'service_problems']);
        $billing = $this->department($organization, 'facturation', 'Facturation', ['billing']);
        $sara->departments()->syncWithoutDetaching([$technical->id]);
        $youssef->departments()->syncWithoutDetaching([$billing->id]);

        foreach ([
            'urgent' => [30, 240],
            'high' => [60, 480],
            'medium' => [240, 1440],
            'low' => [480, 4320],
        ] as $priority => [$responseMinutes, $resolutionMinutes]) {
            SlaConfiguration::updateOrCreate(
                ['organization_id' => $organization->id, 'priority' => $priority],
                ['response_minutes' => $responseMinutes, 'resolution_minutes' => $resolutionMinutes, 'auto_escalate' => true],
            );
        }

        $this->article($organization, $admin, 'Réinitialiser mon mot de passe', 'reinitialiser-mot-de-passe', 'account_issues');
        $this->article($organization, $admin, 'Comprendre une facture', 'comprendre-une-facture', 'billing');

        $this->complaint($organization, $client, $technical, null, 'Impossible d’accéder à mon compte', 'Le lien de réinitialisation ne fonctionne plus depuis ce matin.', 'account_issues', TicketPriority::HIGH, TicketStatus::NEW);
        $this->complaint($organization, $client, $technical, $sara, 'Erreur pendant le paiement', 'Le paiement échoue après validation de ma carte.', 'technical_support', TicketPriority::URGENT, TicketStatus::IN_PROGRESS, 'Nous vérifions le problème de paiement. Nous revenons vers vous rapidement.');
        $resolved = $this->complaint($organization, $client, $billing, $youssef, 'Montant incorrect sur ma facture', 'La facture semble contenir un montant en double.', 'billing', TicketPriority::MEDIUM, TicketStatus::RESOLVED, 'La facture a été corrigée. Merci de nous avoir contactés.');

        CustomerFeedback::firstOrCreate(
            ['ticket_id' => $resolved->id],
            ['organization_id' => $organization->id, 'client_id' => $client->id, 'rating' => 5, 'comment' => 'Réponse rapide et claire.'],
        );
    }

    private function seedSingleAgentWorkspace(Organization $organization): void
    {
        $hasActiveAdmin = User::query()
            ->where('organization_id', $organization->id)
            ->where('role', UserRole::COMPANY_ADMIN)
            ->where('is_active', true)
            ->exists();

        if ($hasActiveAdmin) {
            throw new RuntimeException('The agent-only demo organization must not have an active Company Admin.');
        }

        $agent = $this->user($organization, 'agent@agent-only-demo.test', 'Nora Support', UserRole::SUPPORT_AGENT, 'AgentDemo2026!');
        $client = $this->user($organization, 'client@agent-only-demo.test', 'Adam Client', UserRole::CLIENT, 'ClientDemo2026!');

        $this->complaint(
            $organization,
            $client,
            null,
            null,
            'Question sur mon espace client',
            'Je ne trouve pas où modifier les informations de mon compte.',
            'account_issues',
            TicketPriority::MEDIUM,
            TicketStatus::NEW,
        );

        $this->command?->info("Agent-only demo acting admin: {$agent->email} / AgentDemo2026!");
    }

    private function user(Organization $organization, string $email, string $name, UserRole $role, string $password): User
    {
        return User::updateOrCreate(
            ['organization_id' => $organization->id, 'email' => $email],
            [
                'name' => $name,
                'password' => Hash::make($password),
                'role' => $role,
                'is_active' => true,
                'is_available' => $role === UserRole::SUPPORT_AGENT,
                'email_verified_at' => now(),
            ],
        );
    }

    private function department(Organization $organization, string $slug, string $name, array $categories): Department
    {
        return Department::updateOrCreate(
            ['organization_id' => $organization->id, 'slug' => $slug],
            ['name' => $name, 'categories' => $categories, 'is_active' => true],
        );
    }

    private function article(Organization $organization, User $admin, string $title, string $slug, string $category): void
    {
        KnowledgeBaseArticle::updateOrCreate(
            ['organization_id' => $organization->id, 'slug' => $slug],
            [
                'author_id' => $admin->id,
                'title' => $title,
                'category' => $category,
                'content' => "Guide pratique : {$title}. Si le problème persiste, envoyez une réclamation à l’équipe support.",
                'excerpt' => "Informations utiles : {$title}.",
                'is_published' => true,
                'published_at' => now(),
            ],
        );
    }

    private function complaint(
        Organization $organization,
        User $client,
        ?Department $department,
        ?User $agent,
        string $title,
        string $description,
        string $category,
        TicketPriority $priority,
        TicketStatus $status,
        ?string $reply = null,
    ): Ticket {
        $reference = 'DEMO-'.str_pad((string) $organization->id, 3, '0', STR_PAD_LEFT).'-'.strtoupper(substr(md5($title), 0, 6));

        $ticket = Ticket::firstOrCreate(
            ['reference' => $reference],
            [
                'organization_id' => $organization->id,
                'client_id' => $client->id,
                'department_id' => $department?->id,
                'assigned_agent_id' => $agent?->id,
                'title' => $title,
                'description' => $description,
                'category' => $category,
                'priority' => $priority,
                'status' => $status,
                'response_due_at' => now()->addHours(4),
                'resolution_due_at' => now()->addDay(),
                'first_responded_at' => $reply ? now()->subHours(2) : null,
                'resolved_at' => $status === TicketStatus::RESOLVED ? now()->subHour() : null,
            ],
        );

        $this->message($ticket, $client, $description);
        if ($agent && $reply) {
            $this->message($ticket, $agent, $reply);
            $this->message($ticket, $agent, 'Note de suivi interne : vérifier les éléments avant de clôturer.', true);
        }

        TicketHistory::firstOrCreate(
            ['ticket_id' => $ticket->id, 'event' => 'created'],
            ['organization_id' => $organization->id, 'actor_id' => $client->id],
        );

        return $ticket;
    }

    private function message(Ticket $ticket, User $author, string $body, bool $internal = false): void
    {
        TicketMessage::firstOrCreate(
            ['ticket_id' => $ticket->id, 'author_id' => $author->id, 'body' => $body, 'is_internal_note' => $internal],
            ['organization_id' => $ticket->organization_id],
        );
    }
}
