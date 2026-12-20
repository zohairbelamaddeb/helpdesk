import { useState } from 'react';
import { Download } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { LoadingPage } from '@/components/shared/LoadingBlock';
import { ErrorState } from '@/components/shared/ErrorState';
import { StatCard } from '@/components/dashboard/StatCard';
import { PriorityDistributionChart, CategoryBreakdownChart, AgentWorkloadChart } from '@/components/charts/AnalyticsCharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAnalyticsDashboard, useExportCsv } from '@/hooks/useAnalytics';
import { useToast } from '@/context/ToastContext';
import { formatMinutes, formatPercent } from '@/utils/formatters';
import { Star, Clock, AlertCircle, CheckCircle2 } from 'lucide-react';
export default function AdminAnalyticsPage() {
    const [from, setFrom] = useState('');
    const [to, setTo] = useState('');
    const { data, isLoading, isError, refetch } = useAnalyticsDashboard({ from: from || undefined, to: to || undefined });
    const exportCsv = useExportCsv();
    const { toast } = useToast();
    const handleExport = async () => {
        try {
            await exportCsv.mutateAsync({ from: from || undefined, to: to || undefined });
            toast({ title: 'Export CSV téléchargé', variant: 'success' });
        }
        catch (err) {
            toast({ title: "Échec de l'export", description: err.message, variant: 'error' });
        }
    };
    return (<div className="space-y-6">
      <PageHeader title="Analytique" description="Statistiques détaillées sur les réclamations, agents et satisfaction client" actions={<Button variant="outline" onClick={handleExport} loading={exportCsv.isPending}>
            <Download className="h-4 w-4"/>
            Exporter en CSV
          </Button>}/>

      <Card>
        <CardContent className="flex flex-wrap items-end gap-3 pt-5">
          <div className="space-y-1.5">
            <Label>Du</Label>
            <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)}/>
          </div>
          <div className="space-y-1.5">
            <Label>Au</Label>
            <Input type="date" value={to} onChange={(e) => setTo(e.target.value)}/>
          </div>
          {(from || to) && (<Button variant="ghost" onClick={() => { setFrom(''); setTo(''); }}>
              Réinitialiser
            </Button>)}
        </CardContent>
      </Card>

      {isLoading && <LoadingPage />}
      {isError && <ErrorState onRetry={() => refetch()}/>}

      {data && (<>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Temps de réponse moyen" value={formatMinutes(data.average_response_minutes)} icon={Clock}/>
            <StatCard label="Temps de résolution moyen" value={formatMinutes(data.average_resolution_minutes)} icon={Clock}/>
            <StatCard label="Conformité SLA" value={formatPercent(data.sla_compliance_rate)} icon={CheckCircle2} tone="success"/>
            <StatCard label="Réclamations en retard" value={data.overdue_tickets} icon={AlertCircle} tone="danger"/>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-sm">
                <Star className="h-4 w-4 text-warning-500"/>
                Satisfaction client
              </CardTitle>
            </CardHeader>
            <CardContent className="flex items-center gap-6">
              <div>
                <p className="text-3xl font-semibold text-foreground">
                  {data.customer_satisfaction.average_rating.toFixed(1)} / 5
                </p>
                <p className="text-sm text-muted-foreground">
                  Basé sur {data.customer_satisfaction.total_ratings} évaluation(s)
                </p>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <PriorityDistributionChart data={data.ticket_priority_distribution}/>
            <CategoryBreakdownChart data={data.ticket_categories}/>
          </div>

          <AgentWorkloadChart data={data.agent_workload}/>
        </>)}
    </div>);
}
