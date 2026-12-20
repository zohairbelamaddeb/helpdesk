import { useNavigate } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { PriorityBadge } from '@/components/shared/PriorityBadge';
import { EmptyState } from '@/components/shared/EmptyState';
import { LoadingBlock } from '@/components/shared/LoadingBlock';
import { ErrorState } from '@/components/shared/ErrorState';
import { Pagination } from '@/components/ui/pagination';
import { formatRelative } from '@/utils/formatters';
import { CATEGORY_LABELS } from '@/utils/labels';
import { Ticket as TicketIcon } from 'lucide-react';
export function TicketTable({ data, isLoading, isError, basePath, onPageChange, onRetry, showClient = true, showAgent = true, emptyTitle = 'Aucune réclamation trouvée', emptyDescription = "Aucune réclamation ne correspond aux filtres actuels.", }) {
    const navigate = useNavigate();
    if (isLoading && !data) {
        return <LoadingBlock rows={6}/>;
    }
    if (isError) {
        return <ErrorState onRetry={onRetry}/>;
    }
    const tickets = data?.data ?? [];
    if (tickets.length === 0) {
        return <EmptyState icon={TicketIcon} title={emptyTitle} description={emptyDescription}/>;
    }
    return (<div className="overflow-hidden rounded-xl border border-border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Référence</TableHead>
            <TableHead>Titre</TableHead>
            <TableHead>Catégorie</TableHead>
            {showClient && <TableHead>Client</TableHead>}
            {showAgent && <TableHead>Agent</TableHead>}
            <TableHead>Priorité</TableHead>
            <TableHead>Statut</TableHead>
            <TableHead>Mis à jour</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {tickets.map((ticket) => (<TableRow key={ticket.id} className="cursor-pointer" onClick={() => navigate(`${basePath}/${ticket.id}`)}>
              <TableCell className="font-mono text-xs text-muted-foreground">{ticket.reference}</TableCell>
              <TableCell className="max-w-[260px]">
                <div className="flex items-center gap-1.5 truncate font-medium text-foreground">
                  {ticket.is_overdue && <AlertCircle className="h-3.5 w-3.5 shrink-0 text-danger-500"/>}
                  <span className="truncate">{ticket.title}</span>
                </div>
              </TableCell>
              <TableCell className="text-muted-foreground">
                {ticket.category ? CATEGORY_LABELS[ticket.category] : '—'}
              </TableCell>
              {showClient && <TableCell>{ticket.client?.name ?? '—'}</TableCell>}
              {showAgent && <TableCell>{ticket.assigned_agent?.name ?? 'Non assigné'}</TableCell>}
              <TableCell>
                <PriorityBadge priority={ticket.priority}/>
              </TableCell>
              <TableCell>
                <StatusBadge status={ticket.status}/>
              </TableCell>
              <TableCell className="text-muted-foreground">{formatRelative(ticket.updated_at)}</TableCell>
            </TableRow>))}
        </TableBody>
      </Table>
      {data && <Pagination meta={data.meta} onPageChange={onPageChange}/>}
    </div>);
}
