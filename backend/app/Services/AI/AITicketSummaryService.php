<?php

namespace App\Services\AI;

use App\Enums\AIAnalysisType;
use App\Models\AIAnalysis;
use App\Models\Ticket;
use App\Models\User;
use App\Services\AI\Exceptions\AIProviderException;
use Throwable;

/**
 * Section 18-E: AI Ticket Summarization.
 */
class AITicketSummaryService
{
    public function __construct(
        private readonly AIProviderInterface $provider,
        private readonly AIUsageTracker $usage,
    ) {}

    /**
     * @return array{original_problem: string, key_information: string, actions_taken: string, current_status: string, remaining_actions: string}
     *
     * @throws AIProviderException
     */
    public function summarize(Ticket $ticket, User $requestedBy): array
    {
        if (! config('ai.features.summarization')) {
            throw AIProviderException::featureDisabled('summarization');
        }

        if (! $this->provider->isConfigured()) {
            throw AIProviderException::notConfigured();
        }

        $history = $ticket->messages()
            ->with('author:id,name,role')
            ->orderBy('created_at')
            ->get()
            ->map(fn ($m) => sprintf(
                '[%s%s] %s: %s',
                $m->created_at->toDateTimeString(),
                $m->is_internal_note ? ', internal note' : '',
                $m->author->role->value,
                $m->body
            ))
            ->implode("\n");

        $messages = [
            ['role' => 'system', 'content' => 'Summarize this support ticket conversation. Respond ONLY with JSON: '.
                '{"original_problem": string, "key_information": string, "actions_taken": string, '.
                '"current_status": string, "remaining_actions": string}. Keep each field to 1-3 sentences.',
            ],
            ['role' => 'user', 'content' => "Ticket: {$ticket->title}\nStatus: {$ticket->status->value}\n\n".
                "Description: {$ticket->description}\n\nConversation:\n{$history}",
            ],
        ];

        try {
            $response = $this->provider->chatJson($messages);
            $this->usage->recordSuccess('summarization', $response, $ticket->organization_id, $requestedBy->id);

            $decoded = json_decode($response->content, true);
            if (! is_array($decoded)) {
                throw AIProviderException::invalidResponse('expected a JSON object');
            }

            $result = [
                'original_problem' => (string) ($decoded['original_problem'] ?? ''),
                'key_information' => (string) ($decoded['key_information'] ?? ''),
                'actions_taken' => (string) ($decoded['actions_taken'] ?? ''),
                'current_status' => (string) ($decoded['current_status'] ?? ''),
                'remaining_actions' => (string) ($decoded['remaining_actions'] ?? ''),
            ];

            AIAnalysis::create([
                'organization_id' => $ticket->organization_id,
                'ticket_id' => $ticket->id,
                'requested_by' => $requestedBy->id,
                'type' => AIAnalysisType::SUMMARY,
                'provider' => $response->provider,
                'model' => $response->model,
                'result' => $result,
            ]);

            return $result;
        } catch (Throwable $e) {
            $this->usage->recordFailure('summarization', $e, $ticket->organization_id, $requestedBy->id);
            throw $e instanceof AIProviderException ? $e : AIProviderException::requestFailed($e->getMessage());
        }
    }
}
