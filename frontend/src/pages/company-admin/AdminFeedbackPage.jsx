import { Star } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { LoadingPage } from '@/components/shared/LoadingBlock';
import { ErrorState } from '@/components/shared/ErrorState';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useFeedbackStats } from '@/hooks/useFeedback';
export default function AdminFeedbackPage() {
    const { data, isLoading, isError, refetch } = useFeedbackStats();
    if (isLoading)
        return <LoadingPage />;
    if (isError || !data)
        return <ErrorState onRetry={() => refetch()}/>;
    const maxCount = Math.max(1, ...Object.values(data.distribution));
    return (<div className="space-y-6">
      <PageHeader title="Satisfaction client" description="Évaluations laissées par les clients sur les réclamations résolues"/>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Card>
          <CardContent className="flex items-center gap-4 pt-6">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-warning-50">
              <Star className="h-7 w-7 fill-warning-500 text-warning-500"/>
            </div>
            <div>
              <p className="text-3xl font-semibold text-foreground">{data.average_rating.toFixed(1)} / 5</p>
              <p className="text-sm text-muted-foreground">Note moyenne</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-3xl font-semibold text-foreground">{data.total_ratings}</p>
            <p className="text-sm text-muted-foreground">Évaluations reçues</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Répartition des notes</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {[5, 4, 3, 2, 1].map((rating) => {
            const count = data.distribution[String(rating)] ?? 0;
            return (<div key={rating} className="flex items-center gap-3">
                <span className="flex w-10 items-center gap-1 text-sm text-muted-foreground">
                  {rating} <Star className="h-3 w-3"/>
                </span>
                <Progress value={(count / maxCount) * 100} className="flex-1"/>
                <span className="w-8 text-right text-sm text-muted-foreground">{count}</span>
              </div>);
        })}
        </CardContent>
      </Card>
    </div>);
}
