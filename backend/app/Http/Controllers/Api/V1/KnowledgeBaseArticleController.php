<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\KnowledgeBaseArticleResource;
use App\Models\KnowledgeBaseArticle;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class KnowledgeBaseArticleController extends Controller
{
    public function index(Request $request)
    {
        $query = KnowledgeBaseArticle::query()->with('author:id,name');

        if ($request->user()->isClient()) {
            $query->published();
        }

        $query->when($request->filled('category'), fn ($q) => $q->where('category', $request->category))
            ->when($request->filled('search'), fn ($q) => $q->whereFullText(['title', 'content'], $request->search));

        $articles = $query->latest()->paginate($request->integer('per_page', 20));

        // The API wraps responses in its own `{success, message, data}`
        // envelope. Resolve the article resources explicitly so the nested
        // `data` array and pagination metadata both survive JSON encoding.
        return $this->success([
            'data' => KnowledgeBaseArticleResource::collection($articles->getCollection())->resolve($request),
            'meta' => [
                'current_page' => $articles->currentPage(),
                'from' => $articles->firstItem(),
                'last_page' => $articles->lastPage(),
                'per_page' => $articles->perPage(),
                'to' => $articles->lastItem(),
                'total' => $articles->total(),
            ],
        ]);
    }

    public function show(KnowledgeBaseArticle $article)
    {
        $this->authorize('view', $article);

        return $this->success(new KnowledgeBaseArticleResource($article->load('author:id,name')));
    }

    public function store(Request $request)
    {
        $this->authorize('manage', KnowledgeBaseArticle::class);

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'category' => ['nullable', 'string', 'max:255'],
            'content' => ['required', 'string'],
            'excerpt' => ['nullable', 'string', 'max:500'],
            'is_published' => ['sometimes', 'boolean'],
        ]);

        $article = KnowledgeBaseArticle::create($validated + [
            'organization_id' => $request->user()->organization_id,
            'author_id' => $request->user()->id,
            'slug' => $this->uniqueSlug($validated['title'], $request->user()->organization_id),
            'published_at' => ($validated['is_published'] ?? false) ? now() : null,
        ]);

        return $this->success(new KnowledgeBaseArticleResource($article), 'Article created.', 201);
    }

    public function update(Request $request, KnowledgeBaseArticle $article)
    {
        $this->authorize('manage', $article);

        $validated = $request->validate([
            'title' => ['sometimes', 'string', 'max:255'],
            'category' => ['sometimes', 'nullable', 'string', 'max:255'],
            'content' => ['sometimes', 'string'],
            'excerpt' => ['sometimes', 'nullable', 'string', 'max:500'],
            'is_published' => ['sometimes', 'boolean'],
        ]);

        if (isset($validated['is_published'])) {
            $validated['published_at'] = $validated['is_published'] ? now() : null;
        }

        $article->update($validated);

        return $this->success(new KnowledgeBaseArticleResource($article->fresh()), 'Article updated.');
    }

    public function destroy(KnowledgeBaseArticle $article)
    {
        $this->authorize('manage', $article);
        $article->delete();

        return $this->success(null, 'Article removed.');
    }

    private function uniqueSlug(string $title, int $organizationId): string
    {
        $base = Str::slug($title);
        $slug = $base;
        $i = 1;

        while (KnowledgeBaseArticle::forOrganization($organizationId)->where('slug', $slug)->exists()) {
            $slug = "{$base}-{$i}";
            $i++;
        }

        return $slug;
    }
}
