<?php

namespace App\Services\AI;

use App\Services\AI\DTO\AIChatResponse;
use App\Services\AI\DTO\AIEmbeddingResponse;
use App\Services\AI\Exceptions\AIProviderException;

/**
 * Contract every AI provider driver must satisfy. Business-logic services
 * (AIClassificationService, AIReplySuggestionService, etc.) depend only on
 * this interface, never on a concrete provider -- so swapping OpenAI for
 * Anthropic, Azure OpenAI, or a self-hosted model later requires writing
 * one new class, with zero changes anywhere else.
 */
interface AIProviderInterface
{
    /**
     * Send a chat/completion request and return normalized text output.
     *
     * @param  array<int, array{role: string, content: string}>  $messages
     * @param  array{temperature?: float, max_tokens?: int, response_format?: string}  $options
     *
     * @throws AIProviderException
     */
    public function chat(array $messages, array $options = []): AIChatResponse;

    /**
     * Send a chat/completion request and require the provider to return
     * valid JSON matching the caller's expected shape. The returned
     * AIChatResponse::$content is guaranteed to be valid JSON text;
     * callers still validate the decoded structure against their schema.
     *
     * @param  array<int, array{role: string, content: string}>  $messages
     *
     * @throws AIProviderException
     */
    public function chatJson(array $messages, array $options = []): AIChatResponse;

    /**
     * Generate an embedding vector for the given text.
     *
     * @throws AIProviderException
     */
    public function embed(string $text): AIEmbeddingResponse;

    public function isConfigured(): bool;

    public function providerName(): string;

    public function modelName(): string;
}
