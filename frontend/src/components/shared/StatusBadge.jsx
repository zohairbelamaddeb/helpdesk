import { Badge } from '@/components/ui/badge';
import { STATUS_LABELS } from '@/utils/labels';
const STATUS_VARIANT = {
    new: 'info',
    open: 'info',
    in_progress: 'warning',
    waiting_for_customer: 'neutral',
    resolved: 'success',
    closed: 'neutral',
    escalated: 'danger',
};
export function StatusBadge({ status }) {
    return <Badge variant={STATUS_VARIANT[status]}>{STATUS_LABELS[status]}</Badge>;
}
