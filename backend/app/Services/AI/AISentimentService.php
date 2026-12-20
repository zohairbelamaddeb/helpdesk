<?php

namespace App\Services\AI;

use App\Enums\AIAnalysisType;
use App\Models\AIAnalysis;
use App\Models\TicketMessage;
use App\Services\AI\Exceptions\AIProviderException;
use Throwable;

/**
 * Section 18-C: AI Sentiment Analysis.
 * Analyzes a single customer message and classifies its sentiment, so
 * support teams can spot dissatisfied customers quickly.
 */
class AISentimentService
{
    public function __construct(
        private readonly AIProviderInterface $provider,
        private readonly AIUsageTracker $usage,
    ) {}

    /**
     * @return array{sentiment: string, confidence: float}
     *
     * @throws AIProviderException
     */
    public function analyze(TicketMessage $message): array
    {
        if (! config('ai.features.sentiment')) {
            throw AIProviderException::featureDisabled('sentiment');
        }

        if (! $this->provider->isConfigured()) {
            throw AIProviderException::notConfigured();
        }

        $sentiments = config('ai.sentiments');

        $messages = [
            ['role' => 'system', 'content' => 'Classify the sentiment of this customer support message as exactly one of: '.
                implode(', ', $sentiments).'. Respond ONLY with JSON: '.
                '{"sentiment": string, "confidence": number 0-1}.',
            ],
            ['role' => 'user', 'content' => $message->body],
        ];

        try {
            $response = $this->provider->chatJson($messages);
            $this->usage->recordSuccess('sentiment', $response, $message->organization_id, $message->author_id);

            $decoded = json_decode($response->content, true);
            if (! is_array($decoded) || ! isset($decoded['sentiment'])) {
                throw AIProviderException::invalidResponse('missing sentiment field');
            }

            $result = [
                'sentiment' => in_array($decoded['sentiment'], $sentiments, true) ? $decoded['sentiment'] : 'neutral',
                'confidence' => is_numeric($decoded['confidence'] ?? null) ? max(0.0, min(1.0, (float) $decoded['confidence'])) : 0.5,
            ];

            AIAnalysis::create([
                'organization_id' => $message->organization_id,
                'ticket_id' => $message->ticket_id,
                'ticket_message_id' => $message->id,
                'type' => AIAnalysisType::SENTIMENT,
                'provider' => $response->provider,
                'model' => $response->model,
                'result' => $result,
                'confidence' => $result['confidence'],
            ]);

            return $result;
        } catch (Throwable $e) {
            $this->usage->recordFailure('sentiment', $e, $message->organization_id, $message->author_id);
            throw $e instanceof AIProviderException ? $e : AIProviderException::requestFailed($e->getMessage());
        }
    }
}
