<?php

namespace App\Services\AI\DTO;

/**
 * Normalized response from any AI provider's chat/completion call,
 * regardless of the underlying API shape.
 */
final class AIChatResponse
{
    public function __construct(
        public readonly string $content,
        public readonly string $provider,
        public readonly string $model,
        public readonly ?int $promptTokens = null,
        public readonly ?int $completionTokens = null,
        public readonly ?int $totalTokens = null,
        public readonly ?int $latencyMs = null,
    ) {}
}
