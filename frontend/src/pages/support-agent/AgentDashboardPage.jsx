import { Clock, Hourglass, CheckCircle2, Ticket as TicketIcon, PauseCircle, Hand } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatCard } from '@/components/dashboard/StatCard';
import { TicketTable } from '@/components/tickets/TicketTable';
import { useAuth } from '@/context/AuthContext';
import { useTicketsList } from '@/hooks/useTickets';
export default function AgentDashboardPage() {
    const { user } = useAuth();
    const { data: assigned } = useTicketsList({ assigned_agent_id: user?.id, per_page: 1 });
    const { data: open } = useTicketsList({ assigned_agent_id: user?.id, status: 'open', per_page: 1 });
    const { data: inProgress } = useTicketsList({ assigned_agent_id: user?.id, status: 'in_progress', per_page: 1 });
    const { data: waiting } = useTicketsList({ assigned_agent_id: user?.id, status: 'waiting_for_customer', per_page: 1 });
    const { data: resolved } = useTicketsList({ assigned_agent_id: user?.id, status: 'resolved', per_page: 1 });
    const { data: recent, isLoading, isError, refetch } = useTicketsList({
        assigned_agent_id: user?.id,
        per_page: 6,
        sort: '-created_at',
    });
    const { data: available } = useTicketsList({ unassigned_only: true, per_page: 1 });
    const { data: availableRecent, isLoading: availableLoading, isError: availableError, refetch: refetchAvailable } = useTicketsList({
        unassigned_only: true,
        per_page: 6,
        sort: '-created_at',
    });
    return (<div className="space-y-6">
      <PageHeader title={`Bonjour ${user?.name?.split(' ')[0] ?? ''}`} description="Votre file de réclamations et votre charge de travail actuelle"/>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard label="Réclamations attribuées" value={assigned?.meta.total ?? 0} icon={TicketIcon}/>
        <StatCard label="Ouverts" value={open?.meta.total ?? 0} icon={Clock} tone="info"/>
        <StatCard label="En cours" value={inProgress?.meta.total ?? 0} icon={Hourglass} tone="warning"/>
        <StatCard label="En attente client" value={waiting?.meta.total ?? 0} icon={PauseCircle} tone="default"/>
        <StatCard label="Résolus" value={resolved?.meta.total ?? 0} icon={CheckCircle2} tone="success"/>
        <StatCard label="À prendre en charge" value={available?.meta.total ?? 0} icon={Hand} tone="info" hint="Réclamations accessibles dans vos équipes"/>
      </div>

      <div className="space-y-3">
        <h2 className="text-base font-semibold text-foreground">Réclamations disponibles</h2>
        <TicketTable data={availableRecent} isLoading={availableLoading} isError={availableError} basePath="/agent/tickets" onPageChange={() => { }} onRetry={() => refetchAvailable()} showAgent={false} emptyTitle="Aucune réclamation à prendre" emptyDescription="Les nouvelles réclamations de vos équipes apparaîtront ici."/>
      </div>

      <div className="space-y-3">
        <h2 className="text-base font-semibold text-foreground">Mes réclamations récentes</h2>
        <TicketTable data={recent} isLoading={isLoading} isError={isError} basePath="/agent/tickets" onPageChange={() => { }} onRetry={() => refetch()} showAgent={false} emptyTitle="Aucune réclamation attribuée" emptyDescription="Les réclamations qui vous sont attribuées apparaîtront ici."/>
      </div>
    </div>);
}
