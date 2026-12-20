import { Building2, CheckCircle2, PauseCircle, Ticket as TicketIcon, Users as UsersIcon } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatCard } from '@/components/dashboard/StatCard';
import { LoadingPage } from '@/components/shared/LoadingBlock';
import { ErrorState } from '@/components/shared/ErrorState';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { usePlatformStats } from '@/hooks/useSuperAdmin';
export default function SuperAdminDashboardPage() {
    const { data, isLoading, isError, refetch } = usePlatformStats();
    if (isLoading)
        return <LoadingPage />;
    if (isError || !data)
        return <ErrorState onRetry={() => refetch()}/>;
    return (<div className="space-y-6">
      <PageHeader title="Tableau de bord plateforme" description="Vue d'ensemble de toutes les organisations HelpDesk"/>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Organisations" value={data.total_organizations} icon={Building2}/>
        <StatCard label="Organisations actives" value={data.active_organizations} icon={CheckCircle2} tone="success"/>
        <StatCard label="Organisations suspendues" value={data.suspended_organizations} icon={PauseCircle} tone="danger"/>
        <StatCard label="Utilisateurs totaux" value={data.total_users} icon={UsersIcon}/>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <StatCard label="Réclamations totales (plateforme)" value={data.total_tickets} icon={TicketIcon}/>
        <StatCard label="Réclamations (30 derniers jours)" value={data.tickets_last_30_days} icon={TicketIcon} tone="info"/>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Répartition des abonnements</CardTitle>
        </CardHeader>
        <CardContent>
          {data.subscriptions_by_plan.length === 0 ? (<p className="text-sm text-muted-foreground">Aucune donnée d'abonnement.</p>) : (<div className="flex flex-wrap gap-3">
              {data.subscriptions_by_plan.map((s) => (<Badge key={s.subscription_plan_id} variant="info" className="px-3 py-1.5 text-sm">
                  {s.plan?.display_name ?? `Plan #${s.subscription_plan_id}`} — {s.total}
                </Badge>))}
            </div>)}
        </CardContent>
      </Card>
    </div>);
}
