<?php

namespace App\Providers;

use App\Services\AI\AIProviderInterface;
use App\Services\AI\Providers\OpenAICompatibleProvider;
use Illuminate\Support\ServiceProvider;

/**
 * Wires the configured AI provider driver to the AIProviderInterface
 * contract. This is the single place that knows which concrete driver
 * is active -- every AI*Service class type-hints the interface only.
 */
class AIServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->bind(AIProviderInterface::class, function () {
            $driver = config('ai.provider', 'openai_compatible');

            return match ($driver) {
                // Add new drivers here (e.g. 'anthropic' => AnthropicProvider::class)
                // without touching any AI*Service class.
                default => $this->makeOpenAICompatibleProvider(),
            };
        });
    }

    private function makeOpenAICompatibleProvider(): OpenAICompatibleProvider
    {
        $config = config('ai.providers.openai_compatible');

        return new OpenAICompatibleProvider(
            apiKey: $config['api_key'],
            baseUrl: $config['base_url'],
            chatModel: $config['chat_model'],
            embeddingModel: $config['embedding_model'],
            embeddingDimensions: $config['embedding_dimensions'],
            timeout: $config['timeout'],
            maxRetries: $config['max_retries'],
            temperature: $config['temperature'],
            maxOutputTokens: $config['max_output_tokens'],
        );
    }
}
