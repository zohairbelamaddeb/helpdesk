<?php

use App\Models\AIEmbedding;

it('computes cosine similarity of 1.0 for identical vectors', function () {
    $embedding = new AIEmbedding(['vector' => [1, 0, 0, 1]]);

    expect($embedding->cosineSimilarityWith([1, 0, 0, 1]))->toBeGreaterThan(0.999999999);
});

it('computes cosine similarity of 0.0 for orthogonal vectors', function () {
    $embedding = new AIEmbedding(['vector' => [1, 0]]);

    expect($embedding->cosineSimilarityWith([0, 1]))->toBe(0.0);
});

it('returns 0.0 instead of dividing by zero for a zero vector', function () {
    $embedding = new AIEmbedding(['vector' => [0, 0, 0]]);

    expect($embedding->cosineSimilarityWith([1, 2, 3]))->toBe(0.0);
});

it('ranks a closer vector above a more distant one', function () {
    $embedding = new AIEmbedding(['vector' => [1, 1, 0]]);

    $closeSimilarity = $embedding->cosineSimilarityWith([1, 1, 0.1]);
    $farSimilarity = $embedding->cosineSimilarityWith([-1, -1, 0]);

    expect($closeSimilarity)->toBeGreaterThan($farSimilarity);
});
