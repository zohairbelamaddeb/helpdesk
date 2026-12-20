import { Link } from 'react-router-dom';
import { CheckCircle2, Clock, PlusCircle, Ticket as TicketIcon } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatCard } from '@/components/dashboard/StatCard';
import { TicketTable } from '@/components/tickets/TicketTable';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/AuthContext';
import { useTicketsList } from '@/hooks/useTickets';
import { useCurrentOrganization } from '@/hooks/useOrganization';
export default function ClientDashboardPage() {
    const { user } = useAuth();
    const { data: organization } = useCurrentOrganization();
    const { data: allTickets } = useTicketsList({ per_page: 1 });
    const { data: openTickets } = useTicketsList({ status: 'open', per_page: 1 });
    const { data: pendingTickets } = useTicketsList({ status: 'waiting_for_customer', per_page: 1 });
    const { data: resolvedTickets } = useTicketsList({ status: 'resolved', per_page: 1 });
    const { data: recent, isLoading, isError, refetch } = useTicketsList({ per_page: 5, sort: '-created_at' });
    return (<div className="space-y-6">
      <PageHeader title={`Bonjour ${user?.name?.split(' ')[0] ?? ''}`} description={`Vos réclamations auprès de ${organization?.name ?? 'votre entreprise'}`} actions={<Button asChild>
            <Link to="/client/tickets/new">
              <PlusCircle className="h-4 w-4"/>
              Nouvelle réclamation
            </Link>
          </Button>}/>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total de mes réclamations" value={allTickets?.meta.total ?? 0} icon={TicketIcon}/>
        <StatCard label="Ouverts" value={openTickets?.meta.total ?? 0} icon={Clock} tone="info"/>
        <StatCard label="En attente de ma réponse" value={pendingTickets?.meta.total ?? 0} icon={Clock} tone="warning"/>
        <StatCard label="Résolus" value={resolvedTickets?.meta.total ?? 0} icon={CheckCircle2} tone="success"/>
      </div>

      <div className="space-y-3">
        <h2 className="text-base font-semibold text-foreground">Réclamations récentes</h2>
        <TicketTable data={recent} isLoading={isLoading} isError={isError} basePath="/client/tickets" onPageChange={() => { }} onRetry={() => refetch()} showClient={false} emptyTitle="Aucune réclamation pour le moment" emptyDescription="Déposez votre première réclamation pour contacter le support."/>
      </div>
    </div>);
}
