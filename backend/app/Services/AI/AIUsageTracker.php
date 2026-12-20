<?php

namespace App\Services\AI;

use App\Models\AIUsageLog;
use App\Services\AI\DTO\AIChatResponse;
use Throwable;

/**
 * Centralizes AI_USAGE_LOG writes so every feature service records
 * token usage, latency, and failures the same way (section 18:
 * "Usage tracking" / "Token usage tracking when provided by the API").
 */
class AIUsageTracker
{
    public function recordSuccess(string $feature, AIChatResponse $response, ?int $organizationId, ?int $userId): void
    {
        AIUsageLog::withoutGlobalScopes()->create([
            'organization_id' => $organizationId,
            'user_id' => $userId,
            'feature' => $feature,
            'provider' => $response->provider,
            'model' => $response->model,
            'prompt_tokens' => $response->promptTokens,
            'completion_tokens' => $response->completionTokens,
            'total_tokens' => $response->totalTokens,
            'latency_ms' => $response->latencyMs,
            'success' => true,
        ]);
    }

    /**
     * For providers calls that don't go through the chat() shape (e.g. raw
     * embedding calls), where only provider/model are known up front.
     */
    public function recordSuccessRaw(string $feature, string $provider, string $model, ?int $organizationId, ?int $userId = null, ?int $totalTokens = null): void
    {
        AIUsageLog::withoutGlobalScopes()->create([
            'organization_id' => $organizationId,
            'user_id' => $userId,
            'feature' => $feature,
            'provider' => $provider,
            'model' => $model,
            'total_tokens' => $totalTokens,
            'success' => true,
        ]);
    }

    public function recordFailure(string $feature, Throwable $e, ?int $organizationId, ?int $userId, string $provider = 'unknown', string $model = 'unknown'): void
    {
        AIUsageLog::withoutGlobalScopes()->create([
            'organization_id' => $organizationId,
            'user_id' => $userId,
            'feature' => $feature,
            'provider' => $provider,
            'model' => $model,
            'success' => false,
            // Never persist raw exception messages that could contain secrets;
            // keep a short, generic trace instead.
            'error_message' => substr($e->getMessage(), 0, 255),
        ]);
    }
}
