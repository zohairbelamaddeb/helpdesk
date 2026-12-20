import { useParams } from 'react-router-dom';
import { ErrorState } from '@/components/shared/ErrorState';
import { LoadingPage } from '@/components/shared/LoadingBlock';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { useArticle } from '@/hooks/useKnowledgeBase';
import { useBreadcrumbLabel } from '@/context/BreadcrumbContext';
import { formatDate } from '@/utils/formatters';
export default function KnowledgeBaseArticlePage() {
    const { id } = useParams();
    const { data: article, isLoading, isError, refetch } = useArticle(Number(id));
    useBreadcrumbLabel(article?.title);
    if (isLoading)
        return <LoadingPage />;
    if (isError || !article)
        return <ErrorState onRetry={() => refetch()}/>;
    return (<article className="mx-auto max-w-3xl space-y-4">
      <div className="space-y-2">
        {article.category && <Badge variant="info">{article.category}</Badge>}
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">{article.title}</h1>
        <p className="text-sm text-muted-foreground">
          {article.author?.name && `Par ${article.author.name} · `}
          Publié le {formatDate(article.published_at, 'd MMM yyyy')}
        </p>
      </div>
      <Card>
        <CardContent className="prose prose-sm max-w-none pt-6 text-foreground">
          <p className="whitespace-pre-wrap">{article.content}</p>
        </CardContent>
      </Card>
    </article>);
}
