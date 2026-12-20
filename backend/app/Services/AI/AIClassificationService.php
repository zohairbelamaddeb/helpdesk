<?php

namespace App\Services\AI;

use App\Enums\AIAnalysisType;
use App\Models\AIAnalysis;
use App\Models\Ticket;
use App\Models\User;
use App\Services\AI\Exceptions\AIProviderException;
use Illuminate\Support\Facades\Log;
use Throwable;

/**
 * Section 18-A: AI Ticket Classification.
 * Analyzes a ticket's title/description and returns a structured category
 * + suggested department, persisted as an AIAnalysis record.
 */
class AIClassificationService
{
    public function __construct(
        private readonly AIProviderInterface $provider,
        private readonly AIUsageTracker $usage,
    ) {}

    /**
     * @return array{category: string, confidence: float, suggested_department: ?string, reasoning: string}
     *
     * @throws AIProviderException
     */
    public function classify(Ticket $ticket, ?User $requestedBy = null): array
    {
        if (! config('ai.features.classification')) {
            throw AIProviderException::featureDisabled('classification');
        }

        if (! $this->provider->isConfigured()) {
            throw AIProviderException::notConfigured();
        }

        $categories = config('ai.categories');
        $departments = $ticket->organization->departments()
            ->where('is_active', true)
            ->pluck('name', 'slug')
            ->toArray();

        $messages = [
            ['role' => 'system', 'content' => 'You are a support ticket classification engine for a helpdesk platform. '.
                'Classify the ticket into exactly one of these categories: '.implode(', ', $categories).'. '.
                'Also suggest the most relevant department from this list (or null if none fit): '.
                (empty($departments) ? 'none available' : implode(', ', array_keys($departments))).'. '.
                'Respond ONLY with JSON: {"category": string, "confidence": number between 0 and 1, '.
                '"suggested_department": string|null, "reasoning": short string}.',
            ],
            ['role' => 'user', 'content' => "Title: {$ticket->title}\n\nDescription: {$ticket->description}"],
        ];

        try {
            $response = $this->provider->chatJson($messages);
            $this->usage->recordSuccess('classification', $response, $ticket->organization_id, $requestedBy?->id);

            $result = $this->parseAndValidate($response->content, $categories, array_keys($departments));

            AIAnalysis::create([
                'organization_id' => $ticket->organization_id,
                'ticket_id' => $ticket->id,
                'requested_by' => $requestedBy?->id,
                'type' => AIAnalysisType::CLASSIFICATION,
                'provider' => $response->provider,
                'model' => $response->model,
                'input_summary' => ['title' => $ticket->title],
                'result' => $result,
                'confidence' => $result['confidence'],
            ]);

            return $result;
        } catch (Throwable $e) {
            $this->usage->recordFailure('classification', $e, $ticket->organization_id, $requestedBy?->id);
            Log::warning('ai.classification_failed', ['ticket_id' => $ticket->id, 'error' => $e->getMessage()]);
            throw $e instanceof AIProviderException ? $e : AIProviderException::requestFailed($e->getMessage());
        }
    }

    /**
     * @param  array<int, string>  $allowedCategories
     * @param  array<int, string>  $allowedDepartmentSlugs
     */
    private function parseAndValidate(string $json, array $allowedCategories, array $allowedDepartmentSlugs): array
    {
        $decoded = json_decode($json, true);

        if (! is_array($decoded) || ! isset($decoded['category'])) {
            throw AIProviderException::invalidResponse('missing category field');
        }

        $category = in_array($decoded['category'], $allowedCategories, true)
            ? $decoded['category']
            : 'other'; // never trust an out-of-enum value from the model

        $department = $decoded['suggested_department'] ?? null;
        if ($department !== null && ! in_array($department, $allowedDepartmentSlugs, true)) {
            $department = null;
        }

        $confidence = is_numeric($decoded['confidence'] ?? null)
            ? max(0.0, min(1.0, (float) $decoded['confidence']))
            : 0.5;

        return [
            'category' => $category,
            'confidence' => $confidence,
            'suggested_department' => $department,
            'reasoning' => is_string($decoded['reasoning'] ?? null) ? substr($decoded['reasoning'], 0, 500) : '',
        ];
    }
}
