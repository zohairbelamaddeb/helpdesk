<?php

namespace App\Services\AI\Providers;

use App\Services\AI\AIProviderInterface;
use App\Services\AI\DTO\AIChatResponse;
use App\Services\AI\DTO\AIEmbeddingResponse;
use App\Services\AI\Exceptions\AIProviderException;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\RequestException;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Throwable;

/**
 * Works against OpenAI itself and any OpenAI-compatible /chat/completions
 * and /embeddings endpoint (Azure OpenAI compatible gateways, vLLM,
 * LM Studio, OpenRouter, etc.) -- only base_url/model need to change.
 */
class OpenAICompatibleProvider implements AIProviderInterface
{
    public function __construct(
        private readonly ?string $apiKey,
        private readonly string $baseUrl,
        private readonly string $chatModel,
        private readonly string $embeddingModel,
        private readonly int $embeddingDimensions,
        private readonly int $timeout,
        private readonly int $maxRetries,
        private readonly float $temperature,
        private readonly int $maxOutputTokens,
    ) {}

    public function isConfigured(): bool
    {
        return ! empty($this->apiKey);
    }

    public function providerName(): string
    {
        return 'openai_compatible';
    }

    public function modelName(): string
    {
        return $this->chatModel;
    }

    public function chat(array $messages, array $options = []): AIChatResponse
    {
        $this->assertConfigured();

        $payload = [
            'model' => $options['model'] ?? $this->chatModel,
            'messages' => $messages,
            'temperature' => $options['temperature'] ?? $this->temperature,
            'max_tokens' => $options['max_tokens'] ?? $this->maxOutputTokens,
        ];

        return $this->sendChatRequest($payload);
    }

    public function chatJson(array $messages, array $options = []): AIChatResponse
    {
        $this->assertConfigured();

        $payload = [
            'model' => $options['model'] ?? $this->chatModel,
            'messages' => $messages,
            'temperature' => $options['temperature'] ?? $this->temperature,
            'max_tokens' => $options['max_tokens'] ?? $this->maxOutputTokens,
            'response_format' => ['type' => 'json_object'],
        ];

        return $this->sendChatRequest($payload);
    }

    public function embed(string $text): AIEmbeddingResponse
    {
        $this->assertConfigured();

        $attempt = 0;
        $lastException = null;

        while ($attempt <= $this->maxRetries) {
            try {
                $response = Http::withToken($this->apiKey)
                    ->timeout($this->timeout)
                    ->baseUrl($this->baseUrl)
                    ->post('/embeddings', [
                        'model' => $this->embeddingModel,
                        'input' => $text,
                    ]);

                $response->throw();

                $data = $response->json();
                $vector = $data['data'][0]['embedding'] ?? null;

                if (! is_array($vector)) {
                    throw AIProviderException::invalidResponse('missing embedding vector in response');
                }

                return new AIEmbeddingResponse(
                    vector: $vector,
                    provider: $this->providerName(),
                    model: $this->embeddingModel,
                    dimensions: count($vector) ?: $this->embeddingDimensions,
                    totalTokens: $data['usage']['total_tokens'] ?? null,
                );
            } catch (ConnectionException|RequestException $e) {
                $lastException = $e;
                $attempt++;
                $this->logAttemptFailure('embed', $attempt, $e);
            }
        }

        throw AIProviderException::requestFailed($lastException?->getMessage() ?? 'unknown error');
    }

    private function sendChatRequest(array $payload): AIChatResponse
    {
        $attempt = 0;
        $lastException = null;
        $start = microtime(true);

        while ($attempt <= $this->maxRetries) {
            try {
                $response = Http::withToken($this->apiKey)
                    ->timeout($this->timeout)
                    ->baseUrl($this->baseUrl)
                    ->post('/chat/completions', $payload);

                // Rate limiting: back off and retry rather than failing immediately.
                if ($response->status() === 429 && $attempt < $this->maxRetries) {
                    $attempt++;
                    usleep((int) (300_000 * $attempt)); // simple linear backoff

                    continue;
                }

                $response->throw();

                $data = $response->json();
                $content = $data['choices'][0]['message']['content'] ?? null;

                if (! is_string($content)) {
                    throw AIProviderException::invalidResponse('missing message content in response');
                }

                return new AIChatResponse(
                    content: $content,
                    provider: $this->providerName(),
                    model: $payload['model'],
                    promptTokens: $data['usage']['prompt_tokens'] ?? null,
                    completionTokens: $data['usage']['completion_tokens'] ?? null,
                    totalTokens: $data['usage']['total_tokens'] ?? null,
                    latencyMs: (int) ((microtime(true) - $start) * 1000),
                );
            } catch (ConnectionException|RequestException $e) {
                $lastException = $e;
                $attempt++;
                $this->logAttemptFailure('chat', $attempt, $e);
            }
        }

        throw AIProviderException::requestFailed($lastException?->getMessage() ?? 'unknown error');
    }

    private function assertConfigured(): void
    {
        if (! $this->isConfigured()) {
            throw AIProviderException::notConfigured();
        }
    }

    /**
     * Log failures without ever leaking the API key or full request payload.
     */
    private function logAttemptFailure(string $operation, int $attempt, Throwable $e): void
    {
        Log::warning('ai_provider.request_failed', [
            'operation' => $operation,
            'attempt' => $attempt,
            'provider' => $this->providerName(),
            'model' => $this->chatModel,
            'error' => $e->getMessage(),
        ]);
    }
}
