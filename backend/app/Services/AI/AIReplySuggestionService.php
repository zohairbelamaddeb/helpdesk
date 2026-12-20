<?php

namespace App\Services\AI;

use App\Models\Ticket;
use App\Models\User;
use App\Services\AI\Exceptions\AIProviderException;
use Throwable;

/**
 * Section 18-D: AI Reply Suggestions.
 * Generates a draft reply for an agent to review and edit. The suggestion
 * is NEVER sent automatically -- the agent must explicitly approve and
 * send it through the normal ticket messaging endpoint.
 */
class AIReplySuggestionService
{
    public function __construct(
        private readonly AIProviderInterface $provider,
        private readonly AIUsageTracker $usage,
    ) {}

    /**
     * @return array{suggestion: string}
     *
     * @throws AIProviderException
     */
    public function suggestReply(Ticket $ticket, User $agent): array
    {
        if (! config('ai.features.reply_suggestion')) {
            throw AIProviderException::featureDisabled('reply_suggestion');
        }

        if (! $this->provider->isConfigured()) {
            throw AIProviderException::notConfigured();
        }

        $history = $ticket->publicMessages()
            ->with('author:id,name,role')
            ->orderBy('created_at')
            ->get()
            ->map(fn ($m) => sprintf('[%s] %s: %s', $m->created_at->toDateTimeString(), $m->author->role->value, $m->body))
            ->implode("\n");

        $messages = [
            ['role' => 'system', 'content' => 'You are a helpful, professional customer support agent assistant. Draft a clear, '.
                'empathetic, and helpful reply to the customer based on the conversation so far. '.
                'Do not invent facts you were not given. Keep it concise and professional. '.
                'This draft will be reviewed and edited by a human agent before sending -- it will '.
                'never be sent automatically.',
            ],
            ['role' => 'user', 'content' => "Ticket: {$ticket->title}\n\nConversation so far:\n{$history}\n\n".
                'Draft the agent\'s next reply to the customer.',
            ],
        ];

        try {
            $response = $this->provider->chat($messages);
            $this->usage->recordSuccess('reply_suggestion', $response, $ticket->organization_id, $agent->id);

            return ['suggestion' => trim($response->content)];
        } catch (Throwable $e) {
            $this->usage->recordFailure('reply_suggestion', $e, $ticket->organization_id, $agent->id);
            throw $e instanceof AIProviderException ? $e : AIProviderException::requestFailed($e->getMessage());
        }
    }
}
