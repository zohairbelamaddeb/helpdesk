<?php

namespace App\Services\AI\DTO;

final class AIEmbeddingResponse
{
    /**
     * @param  array<float>  $vector
     */
    public function __construct(
        public readonly array $vector,
        public readonly string $provider,
        public readonly string $model,
        public readonly int $dimensions,
        public readonly ?int $totalTokens = null,
    ) {}
}
