<?php

namespace App\Models;

use App\Models\Concerns\BelongsToOrganization;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\MorphTo;

class AIEmbedding extends Model
{
    use BelongsToOrganization, HasFactory;

    protected $table = 'ai_embeddings';

    protected $fillable = [
        'organization_id', 'embeddable_type', 'embeddable_id', 'provider', 'model', 'dimensions', 'vector',
    ];

    protected $casts = [
        'vector' => 'array',
    ];

    public function embeddable(): MorphTo
    {
        return $this->morphTo();
    }

    /**
     * Cosine similarity against another vector. Both vectors must share
     * the same dimensionality (enforced by always embedding with the
     * same configured model within an organization).
     */
    public function cosineSimilarityWith(array $other): float
    {
        $dot = 0.0;
        $normA = 0.0;
        $normB = 0.0;

        foreach ($this->vector as $i => $value) {
            $b = $other[$i] ?? 0.0;
            $dot += $value * $b;
            $normA += $value ** 2;
            $normB += $b ** 2;
        }

        if ($normA === 0.0 || $normB === 0.0) {
            return 0.0;
        }

        return $dot / (sqrt($normA) * sqrt($normB));
    }
}
