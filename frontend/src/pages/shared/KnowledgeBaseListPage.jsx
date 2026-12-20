import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Plus, Sparkles } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { SearchInput } from '@/components/shared/SearchInput';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { LoadingBlock } from '@/components/shared/LoadingBlock';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Pagination } from '@/components/ui/pagination';
import { ArticleFormDialog } from '@/components/knowledge-base/ArticleFormDialog';
import { useArticles, useDeleteArticle } from '@/hooks/useKnowledgeBase';
import { useSearchKnowledgeBaseAI } from '@/hooks/useAI';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { Trash2, Pencil } from 'lucide-react';
export function KnowledgeBaseListPage({ basePath, canManage = false }) {
    const { user } = useAuth();
    const { toast } = useToast();
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const { data, isLoading, isError, refetch } = useArticles({ search: search || undefined, page, per_page: 12 });
    const articles = Array.isArray(data?.data) ? data.data : Array.isArray(data) ? data : [];
    const deleteArticle = useDeleteArticle();
    const [aiProblem, setAiProblem] = useState('');
    const aiSearch = useSearchKnowledgeBaseAI();
    const canUseAISearch = user?.role !== 'super_admin';
    const handleDelete = async (id) => {
        try {
            await deleteArticle.mutateAsync(id);
            toast({ title: 'Article supprimé', variant: 'success' });
        }
        catch (err) {
            toast({ title: 'Échec de la suppression', description: err.message, variant: 'error' });
        }
    };
    return (<div className="space-y-6">
      <PageHeader title="Base de connaissances" description="Trouvez des réponses rapides à vos questions" actions={canManage && <ArticleFormDialog trigger={<Button><Plus className="h-4 w-4"/>Nouvel article</Button>}/>}/>

      {canUseAISearch && (<Card className="border-brand-200 bg-brand-50/40">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm">
              <Sparkles className="h-4 w-4 text-brand-500"/>
              Recherche intelligente (IA)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex flex-col gap-2 sm:flex-row">
              <SearchInput value={aiProblem} onChange={setAiProblem} placeholder="Décrivez votre problème en langage naturel..." className="flex-1"/>
              <Button variant="outline" loading={aiSearch.isPending} disabled={!aiProblem.trim()} onClick={() => aiSearch.mutate(aiProblem, {
                onError: (err) => toast({ title: 'IA indisponible', description: err.message, variant: 'warning' }),
            })}>
                Rechercher avec l'IA
              </Button>
            </div>
            {aiSearch.isError && (<Alert variant="warning">
                <AlertDescription>{aiSearch.error.message}</AlertDescription>
              </Alert>)}
            {aiSearch.data && aiSearch.data.length === 0 && (<p className="text-sm text-muted-foreground">Aucun article pertinent trouvé.</p>)}
            {aiSearch.data && aiSearch.data.length > 0 && (<div className="space-y-2">
                {aiSearch.data.map((result) => (<Link key={result.article_id} to={`${basePath}/${result.article_id}`} className="flex items-center justify-between rounded-lg border border-border bg-card p-3 text-sm hover:bg-accent">
                    <div>
                      <p className="font-medium">{result.title}</p>
                      {result.excerpt && <p className="text-xs text-muted-foreground">{result.excerpt}</p>}
                    </div>
                    <Badge variant="info">{Math.round(result.similarity * 100)}%</Badge>
                  </Link>))}
              </div>)}
          </CardContent>
        </Card>)}

      <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Rechercher un article par mot-clé..." className="max-w-md"/>

      {isLoading && <LoadingBlock rows={4}/>}
      {isError && <ErrorState onRetry={() => refetch()}/>}
      {!isLoading && !isError && articles.length === 0 && (<EmptyState icon={BookOpen} title="Aucun article trouvé" description="Essayez une autre recherche."/>)}

      {!isLoading && !isError && articles.length > 0 && (<>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((article) => (<Card key={article.id} className="flex flex-col">
                <CardContent className="flex flex-1 flex-col gap-2 pt-5">
                  <div className="flex items-start justify-between gap-2">
                    <Link to={`${basePath}/${article.id}`} className="font-medium text-foreground hover:text-primary">
                      {article.title}
                    </Link>
                    {!article.is_published && <Badge variant="warning">Brouillon</Badge>}
                  </div>
                  {article.category && <Badge variant="neutral">{article.category}</Badge>}
                  <p className="flex-1 text-sm text-muted-foreground line-clamp-3">{article.excerpt}</p>
                  <div className="flex items-center justify-between pt-2">
                    <Button asChild variant="link" size="sm" className="h-auto p-0">
                      <Link to={`${basePath}/${article.id}`}>Lire l'article →</Link>
                    </Button>
                    {canManage && (<div className="flex gap-1">
                        <ArticleFormDialog article={article} trigger={<Button variant="ghost" size="icon" className="h-7 w-7">
                              <Pencil className="h-3.5 w-3.5"/>
                            </Button>}/>
                        <ConfirmDialog trigger={<Button variant="ghost" size="icon" className="h-7 w-7 text-destructive">
                              <Trash2 className="h-3.5 w-3.5"/>
                            </Button>} title="Supprimer cet article ?" description={`"${article.title}" sera définitivement supprimé.`} onConfirm={() => handleDelete(article.id)}/>
                      </div>)}
                  </div>
                </CardContent>
              </Card>))}
          </div>
          {data?.meta && <div className="rounded-xl border border-border bg-card">
            <Pagination meta={data.meta} onPageChange={setPage}/>
          </div>}
        </>)}
    </div>);
}
