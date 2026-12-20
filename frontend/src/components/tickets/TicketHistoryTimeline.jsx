import { History, UserCheck, ArrowRightLeft, AlertTriangle, Plus } from 'lucide-react';
import { LoadingBlock } from '@/components/shared/LoadingBlock';
import { EmptyState } from '@/components/shared/EmptyState';
import { useTicketHistory } from '@/hooks/useTickets';
import { formatDate } from '@/utils/formatters';
import { STATUS_LABELS } from '@/utils/labels';
const EVENT_ICON = {
    created: Plus,
    assigned: UserCheck,
    reassigned: ArrowRightLeft,
    status_changed: History,
    auto_escalated: AlertTriangle,
    unassigned_queue: History,
};
const EVENT_LABEL = {
    created: 'Réclamation créée',
    assigned: 'Réclamation attribuée',
    reassigned: 'Réclamation réattribuée',
    status_changed: 'Statut modifié',
    auto_escalated: 'Escalade automatique (SLA dépassé)',
    unassigned_queue: 'Placé en file non assignée',
};
export function TicketHistoryTimeline({ ticketId }) {
    const { data: history, isLoading, isError } = useTicketHistory(ticketId);
    if (isLoading)
        return <LoadingBlock rows={4}/>;
    if (isError)
        return <EmptyState icon={History} title="Impossible de charger l'historique"/>;
    if (!history || history.length === 0) {
        return <EmptyState icon={History} title="Aucun historique" description="Les événements de la réclamation apparaîtront ici."/>;
    }
    return (<ol className="relative space-y-5 border-l border-border pl-5">
      {history.map((entry) => {
            const Icon = EVENT_ICON[entry.event] ?? History;
            return (<li key={entry.id} className="relative">
            <span className="absolute -left-[26px] flex h-5 w-5 items-center justify-center rounded-full border border-border bg-card">
              <Icon className="h-3 w-3 text-muted-foreground"/>
            </span>
            <p className="text-sm font-medium text-foreground">{EVENT_LABEL[entry.event] ?? entry.event}</p>
            {entry.event === 'status_changed' && entry.old_value && entry.new_value && (<p className="text-sm text-muted-foreground">
                {STATUS_LABELS[entry.old_value] ?? entry.old_value} →{' '}
                {STATUS_LABELS[entry.new_value] ?? entry.new_value}
              </p>)}
            <p className="text-xs text-muted-foreground">
              {formatDate(entry.created_at)}
              {entry.actor?.name && ` · ${entry.actor.name}`}
            </p>
          </li>);
        })}
    </ol>);
}
