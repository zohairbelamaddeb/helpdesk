<?php

namespace App\Services\AI;

use App\Enums\AIAnalysisType;
use App\Models\AIAnalysis;
use App\Models\Ticket;
use App\Models\User;
use App\Services\AI\Exceptions\AIProviderException;
use Throwable;

/**
 * Section 18-B: AI Priority Suggestions.
 * The AI only *suggests* a priority -- it never overrides admin-configured
 * rules, and the agent/admin must apply it explicitly.
 */
class AIPriorityService
{
    public function __construct(
        private readonly AIProviderInterface $provider,
        private readonly AIUsageTracker $usage,
    ) {}

    /**
     * @return array{priority: string, confidence: float, reasoning: string}
     *
     * @throws AIProviderException
     */
    public function suggestPriority(Ticket $ticket, ?User $requestedBy = null): array
    {
        if (! config('ai.features.priority')) {
            throw AIProviderException::featureDisabled('priority');
        }

        if (! $this->provider->isConfigured()) {
            throw AIProviderException::notConfigured();
        }

        $priorities = config('ai.priorities');

        $messages = [
            ['role' => 'system', 'content' => 'You are a support ticket triage engine. Suggest a priority level based on urgency, '.
                'business impact, and customer tone. Choose exactly one of: '.implode(', ', $priorities).'. '.
                'This is only a suggestion for a human to review -- never state it as final. '.
                'Respond ONLY with JSON: {"priority": string, "confidence": number 0-1, "reasoning": short string}.',
            ],
            ['role' => 'user', 'content' => "Title: {$ticket->title}\n\nDescription: {$ticket->description}"],
        ];

        try {
            $response = $this->provider->chatJson($messages);
            $this->usage->recordSuccess('priority', $response, $ticket->organization_id, $requestedBy?->id);

            $decoded = json_decode($response->content, true);
            if (! is_array($decoded) || ! isset($decoded['priority'])) {
                throw AIProviderException::invalidResponse('missing priority field');
            }

            $result = [
                'priority' => in_array($decoded['priority'], $priorities, true) ? $decoded['priority'] : 'medium',
                'confidence' => is_numeric($decoded['confidence'] ?? null) ? max(0.0, min(1.0, (float) $decoded['confidence'])) : 0.5,
                'reasoning' => is_string($decoded['reasoning'] ?? null) ? substr($decoded['reasoning'], 0, 500) : '',
            ];

            AIAnalysis::create([
                'organization_id' => $ticket->organization_id,
                'ticket_id' => $ticket->id,
                'requested_by' => $requestedBy?->id,
                'type' => AIAnalysisType::PRIORITY,
                'provider' => $response->provider,
                'model' => $response->model,
                'result' => $result,
                'confidence' => $result['confidence'],
            ]);

            return $result;
        } catch (Throwable $e) {
            $this->usage->recordFailure('priority', $e, $ticket->organization_id, $requestedBy?->id);
            throw $e instanceof AIProviderException ? $e : AIProviderException::requestFailed($e->getMessage());
        }
    }
}
