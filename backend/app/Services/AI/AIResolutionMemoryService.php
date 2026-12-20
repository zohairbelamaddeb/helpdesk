<?php

namespace App\Services\AI;

use App\Models\AIEmbedding;
use App\Models\AIResolutionMemory;
use App\Models\Ticket;
use App\Services\AI\Exceptions\AIProviderException;
use Throwable;

/**
 * Section 18-G: AI Resolution Memory.
 *
 * Implements a practical MySQL-only "semantic search" without a vector
 * database: when a ticket is resolved, we ask the AI provider to produce
 * a sanitized problem/solution summary, embed it, and store the vector in
 * ai_embeddings. For a new ticket, we embed its description and rank the
 * organization's own resolution memories by cosine similarity computed in
 * PHP over a bounded, tenant-scoped candidate pool (config: candidate_pool_size).
 *
 * This never surfaces another organization's tickets or solutions -- every
 * query here is scoped to a single organization_id.
 */
class AIResolutionMemoryService
{
    public function __construct(
        private readonly AIProviderInterface $provider,
        private readonly AIUsageTracker $usage,
    ) {}

    /**
     * Call when a ticket transitions to RESOLVED. Produces a sanitized
     * summary (no raw customer PII beyond what's needed to understand the
     * technical issue) and stores an embedding for future recall.
     */
    public function indexResolvedTicket(Ticket $ticket): void
    {
        if (! config('ai.features.resolution_memory') || ! $this->provider->isConfigured()) {
            return; // best-effort background indexing; never breaks the resolve flow
        }

        $conversation = $ticket->publicMessages()
            ->orderBy('created_at')
            ->get()
            ->map(fn ($m) => $m->body)
            ->implode("\n");

        $messages = [
            ['role' => 'system', 'content' => 'Summarize this resolved support ticket into a generic, reusable problem/solution pair '.
                'with NO customer names, emails, phone numbers, or account identifiers. '.
                'Respond ONLY with JSON: {"problem_summary": string, "solution_summary": string}.',
            ],
            ['role' => 'user', 'content' => "Title: {$ticket->title}\n\nDescription: {$ticket->description}\n\n".
                "Conversation:\n{$conversation}",
            ],
        ];

        try {
            $response = $this->provider->chatJson($messages);
            $this->usage->recordSuccess('resolution_memory', $response, $ticket->organization_id, null);

            $decoded = json_decode($response->content, true);
            if (! is_array($decoded)) {
                throw AIProviderException::invalidResponse('expected a JSON object');
            }

            $memory = AIResolutionMemory::updateOrCreate(
                ['ticket_id' => $ticket->id],
                [
                    'organization_id' => $ticket->organization_id,
                    'category' => $ticket->category,
                    'problem_summary' => (string) ($decoded['problem_summary'] ?? $ticket->title),
                    'solution_summary' => (string) ($decoded['solution_summary'] ?? ''),
                ]
            );

            $embedding = $this->provider->embed($memory->problem_summary);

            AIEmbedding::withoutGlobalScopes()->updateOrCreate(
                ['embeddable_type' => AIResolutionMemory::class, 'embeddable_id' => $memory->id],
                [
                    'organization_id' => $ticket->organization_id,
                    'provider' => $embedding->provider,
                    'model' => $embedding->model,
                    'dimensions' => $embedding->dimensions,
                    'vector' => $embedding->vector,
                ]
            );
        } catch (Throwable $e) {
            $this->usage->recordFailure('resolution_memory', $e, $ticket->organization_id, null);
            // Intentionally swallowed: indexing is best-effort background work.
        }
    }

    /**
     * @return array<int, array{ticket_id: int, problem_summary: string, solution_summary: string, similarity: float}>
     *
     * @throws AIProviderException
     */
    public function findSimilarResolutions(Ticket $ticket): array
    {
        if (! config('ai.features.resolution_memory')) {
            throw AIProviderException::featureDisabled('resolution_memory');
        }

        if (! $this->provider->isConfigured()) {
            throw AIProviderException::notConfigured();
        }

        $config = config('ai.resolution_memory');

        try {
            $queryEmbedding = $this->provider->embed($ticket->title."\n\n".$ticket->description);
            $this->usage->recordSuccessRaw('resolution_memory_search', $queryEmbedding->provider, $queryEmbedding->model, $ticket->organization_id);
        } catch (Throwable $e) {
            $this->usage->recordFailure('resolution_memory_search', $e, $ticket->organization_id, null);
            throw $e instanceof AIProviderException ? $e : AIProviderException::requestFailed($e->getMessage());
        }

        $candidates = AIEmbedding::forOrganization($ticket->organization_id)
            ->where('embeddable_type', AIResolutionMemory::class)
            ->latest()
            ->limit($config['candidate_pool_size'])
            ->get();

        $memories = AIResolutionMemory::forOrganization($ticket->organization_id)
            ->whereIn('id', $candidates->pluck('embeddable_id'))
            ->where('ticket_id', '!=', $ticket->id) // never match a ticket against itself
            ->get()
            ->keyBy('id');

        $scored = [];
        foreach ($candidates as $embedding) {
            $memory = $memories->get($embedding->embeddable_id);
            if (! $memory) {
                continue;
            }

            $similarity = $embedding->cosineSimilarityWith($queryEmbedding->vector);
            if ($similarity >= $config['minimum_similarity']) {
                $scored[] = ['memory' => $memory, 'similarity' => $similarity];
            }
        }

        usort($scored, fn ($a, $b) => $b['similarity'] <=> $a['similarity']);

        return collect(array_slice($scored, 0, $config['top_k']))
            ->map(fn ($s) => [
                'ticket_id' => $s['memory']->ticket_id,
                'problem_summary' => $s['memory']->problem_summary,
                'solution_summary' => $s['memory']->solution_summary,
                'similarity' => round($s['similarity'], 4),
            ])
            ->values()
            ->all();
    }
}
