<?php

namespace App\Services\AI;

use App\Models\AIEmbedding;
use App\Models\KnowledgeBaseArticle;
use App\Models\Organization;
use App\Services\AI\Exceptions\AIProviderException;
use Throwable;

/**
 * Section 18-F: AI Knowledge Base Search.
 * Embeds the client's problem description and ranks the organization's
 * own *published* articles by cosine similarity. Strictly tenant-scoped:
 * an organization's articles are never compared against or leaked to
 * another organization's search.
 */
class AIKnowledgeBaseService
{
    public function __construct(
        private readonly AIProviderInterface $provider,
        private readonly AIUsageTracker $usage,
    ) {}

    /**
     * Lazily embeds any published article of the organization that does
     * not yet have an embedding (e.g. newly published articles).
     */
    public function ensureArticlesEmbedded(Organization $organization): void
    {
        $articles = KnowledgeBaseArticle::forOrganization($organization->id)
            ->published()
            ->whereDoesntHave('embedding')
            ->get();

        foreach ($articles as $article) {
            try {
                $embedding = $this->provider->embed($article->title."\n\n".strip_tags($article->content));

                AIEmbedding::withoutGlobalScopes()->updateOrCreate(
                    ['embeddable_type' => KnowledgeBaseArticle::class, 'embeddable_id' => $article->id],
                    [
                        'organization_id' => $organization->id,
                        'provider' => $embedding->provider,
                        'model' => $embedding->model,
                        'dimensions' => $embedding->dimensions,
                        'vector' => $embedding->vector,
                    ]
                );
            } catch (Throwable) {
                // Skip this article; embedding will be retried on next search.
                continue;
            }
        }
    }

    /**
     * @return array<int, array{article_id: int, title: string, excerpt: ?string, similarity: float}>
     *
     * @throws AIProviderException
     */
    public function search(Organization $organization, string $problemDescription, int $limit = 5): array
    {
        if (! config('ai.features.kb_search')) {
            throw AIProviderException::featureDisabled('kb_search');
        }

        if (! $this->provider->isConfigured()) {
            throw AIProviderException::notConfigured();
        }

        $this->ensureArticlesEmbedded($organization);

        try {
            $queryEmbedding = $this->provider->embed($problemDescription);
            $this->usage->recordSuccessRaw('kb_search', $queryEmbedding->provider, $queryEmbedding->model, $organization->id);
        } catch (Throwable $e) {
            $this->usage->recordFailure('kb_search', $e, $organization->id, null);
            throw $e instanceof AIProviderException ? $e : AIProviderException::requestFailed($e->getMessage());
        }

        // Only this organization's embeddings for *published* articles --
        // tenant isolation is enforced at the query level, not just by
        // the caller remembering to filter.
        $candidates = AIEmbedding::forOrganization($organization->id)
            ->where('embeddable_type', KnowledgeBaseArticle::class)
            ->get();

        $publishedArticleIds = KnowledgeBaseArticle::forOrganization($organization->id)
            ->published()
            ->pluck('id')
            ->flip();

        $scored = [];
        foreach ($candidates as $embedding) {
            if (! isset($publishedArticleIds[$embedding->embeddable_id])) {
                continue; // article was unpublished/deleted since being embedded
            }

            $similarity = $embedding->cosineSimilarityWith($queryEmbedding->vector);
            $scored[] = ['embedding' => $embedding, 'similarity' => $similarity];
        }

        usort($scored, fn ($a, $b) => $b['similarity'] <=> $a['similarity']);
        $top = array_slice($scored, 0, $limit);

        $articles = KnowledgeBaseArticle::forOrganization($organization->id)
            ->whereIn('id', array_map(fn ($s) => $s['embedding']->embeddable_id, $top))
            ->get()
            ->keyBy('id');

        return collect($top)
            ->map(function ($s) use ($articles) {
                $article = $articles->get($s['embedding']->embeddable_id);

                return $article ? [
                    'article_id' => $article->id,
                    'title' => $article->title,
                    'excerpt' => $article->excerpt,
                    'similarity' => round($s['similarity'], 4),
                ] : null;
            })
            ->filter()
            ->values()
            ->all();
    }
}
