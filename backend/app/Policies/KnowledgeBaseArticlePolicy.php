<?php

namespace App\Policies;

use App\Models\KnowledgeBaseArticle;
use App\Models\User;

class KnowledgeBaseArticlePolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, KnowledgeBaseArticle $article): bool
    {
        if ($user->organization_id !== $article->organization_id) {
            return false;
        }

        return $article->is_published || $user->isStaff();
    }

    public function manage(User $user, ?KnowledgeBaseArticle $article = null): bool
    {
        if ($article && $user->organization_id !== $article->organization_id) {
            return false;
        }

        return $user->isCompanyAdmin();
    }
}
