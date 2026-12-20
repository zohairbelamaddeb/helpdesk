<?php

namespace App\Services\AI;

use App\Enums\AIAnalysisType;
use App\Models\AIAnalysis;
use App\Models\Organization;
use App\Models\Ticket;
use App\Models\User;
use App\Services\AI\Exceptions\AIProviderException;
use Throwable;

/**
 * Section 18-H: AI Ticket Summary for Admin.
 * Produces a trend overview using only data the requesting admin is
 * authorized to see -- a Company Admin only ever sees their own
 * organization's aggregated (non-identifying) ticket data.
 */
class AIAnalyticsService
{
    public function __construct(
        private readonly AIProviderInterface $provider,
        private readonly AIUsageTracker $usage,
    ) {}

    /**
     * @return array{summary: string, common_categories: array, recurring_issues: string}
     *
     * @throws AIProviderException
     */
    public function generateInsights(Organization $organization, User $requestedBy): array
    {
        if (! config('ai.features.admin_insights')) {
            throw AIProviderException::featureDisabled('admin_insights');
        }

        if (! $this->provider->isConfigured()) {
            throw AIProviderException::notConfigured();
        }

        // Only aggregate, anonymized data leaves the backend -- titles are
        // truncated and no customer identifiers are included.
        $recentTickets = Ticket::forOrganization($organization->id)
            ->latest()
            ->limit(200)
            ->get(['title', 'category', 'priority', 'status']);

        $categoryCounts = $recentTickets->countBy('category');

        $sample = $recentTickets->take(100)
            ->map(fn ($t) => "- [{$t->category}/{$t->priority->value}] ".substr($t->title, 0, 120))
            ->implode("\n");

        $messages = [
            ['role' => 'system', 'content' => 'You analyze aggregated, anonymized support-ticket titles for one company to identify '.
                'trends. Respond ONLY with JSON: {"summary": string, "recurring_issues": string}.',
            ],
            ['role' => 'user', 'content' => "Recent ticket titles (category/priority):\n{$sample}\n\n".
                'Identify common complaint categories, frequently reported problems, and main customer concerns.',
            ],
        ];

        try {
            $response = $this->provider->chatJson($messages);
            $this->usage->recordSuccess('admin_insights', $response, $organization->id, $requestedBy->id);

            $decoded = json_decode($response->content, true);
            if (! is_array($decoded)) {
                throw AIProviderException::invalidResponse('expected a JSON object');
            }

            $result = [
                'summary' => (string) ($decoded['summary'] ?? ''),
                'common_categories' => $categoryCounts->toArray(),
                'recurring_issues' => (string) ($decoded['recurring_issues'] ?? ''),
            ];

            AIAnalysis::create([
                'organization_id' => $organization->id,
                'requested_by' => $requestedBy->id,
                'type' => AIAnalysisType::ADMIN_INSIGHTS,
                'provider' => $response->provider,
                'model' => $response->model,
                'result' => $result,
            ]);

            return $result;
        } catch (Throwable $e) {
            $this->usage->recordFailure('admin_insights', $e, $organization->id, $requestedBy->id);
            throw $e instanceof AIProviderException ? $e : AIProviderException::requestFailed($e->getMessage());
        }
    }
}
