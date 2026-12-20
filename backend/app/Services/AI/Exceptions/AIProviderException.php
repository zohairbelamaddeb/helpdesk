<?php

namespace App\Services\AI\Exceptions;

use Exception;

/**
 * Raised for any AI-provider-level failure: missing API key, network
 * timeout, malformed/invalid structured response, rate limiting, etc.
 *
 * Callers (the AI*Service classes) are expected to catch this and fail
 * gracefully -- AI being unavailable must never break the rest of the
 * platform (section 18: "AI features must fail gracefully").
 */
class AIProviderException extends Exception
{
    public static function notConfigured(): self
    {
        return new self(
            'AI provider is not configured. Set AI_API_KEY (and optionally AI_BASE_URL, '.
            'AI_CHAT_MODEL) in your .env file to enable AI features.'
        );
    }

    public static function requestFailed(string $reason): self
    {
        return new self("AI provider request failed: {$reason}");
    }

    public static function invalidResponse(string $reason): self
    {
        return new self("AI provider returned an invalid/unstructured response: {$reason}");
    }

    public static function featureDisabled(string $feature): self
    {
        return new self("The AI feature '{$feature}' is disabled in configuration.");
    }
}
