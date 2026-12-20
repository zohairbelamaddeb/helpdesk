import { CheckCircle2, Clock, Hourglass, Ticket as TicketIcon } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatCard } from '@/components/dashboard/StatCard';
import { TicketTable } from '@/components/tickets/TicketTable';
import { PriorityDistributionChart, CategoryBreakdownChart } from '@/components/charts/AnalyticsCharts';
import { LoadingPage } from '@/components/shared/LoadingBlock';
import { ErrorState } from '@/components/shared/ErrorState';
import { useAnalyticsDashboard } from '@/hooks/useAnalytics';
import { useTicketsList } from '@/hooks/useTickets';
export default function AdminDashboardPage() {
    const { data, isLoading, isError, refetch } = useAnalyticsDashboard({});
    const { data: recent, isLoading: ticketsLoading, isError: ticketsError, refetch: refetchTickets } = useTicketsList({
        per_page: 6,
        sort: '-created_at',
    });
    if (isLoading)
        return <LoadingPage />;
    if (isError || !data)
        return <ErrorState onRetry={() => refetch()}/>;
    return (<div className="space-y-6">
      <PageHeader title="Tableau de bord" description="Vue d'ensemble de l'activité support de votre organisation"/>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total des réclamations" value={data.total_tickets} icon={TicketIcon}/>
        <StatCard label="Nouveaux" value={data.new_tickets} icon={Clock} tone="info"/>
        <StatCard label="En cours" value={data.in_progress_tickets} icon={Hourglass} tone="warning"/>
        <StatCard label="Résolus" value={data.resolved_tickets} icon={CheckCircle2} tone="success"/>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <PriorityDistributionChart data={data.ticket_priority_distribution}/>
        <CategoryBreakdownChart data={data.ticket_categories}/>
      </div>

      <div className="space-y-3">
        <h2 className="text-base font-semibold text-foreground">Activité récente</h2>
        <TicketTable data={recent} isLoading={ticketsLoading} isError={ticketsError} basePath="/admin/tickets" onPageChange={() => { }} onRetry={() => refetchTickets()}/>
      </div>
    </div>);
}
