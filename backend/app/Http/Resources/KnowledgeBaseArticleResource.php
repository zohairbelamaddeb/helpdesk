<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class KnowledgeBaseArticleResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'slug' => $this->slug,
            'category' => $this->category,
            'excerpt' => $this->excerpt,
            'content' => $this->when($request->routeIs('*.knowledge-base.show'), $this->content),
            'is_published' => $this->is_published,
            'published_at' => $this->published_at,
            'author' => new UserResource($this->whenLoaded('author')),
        ];
    }
}
