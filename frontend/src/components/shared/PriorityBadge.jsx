import { Badge } from '@/components/ui/badge';
import { PRIORITY_LABELS } from '@/utils/labels';
const PRIORITY_VARIANT = {
    low: 'neutral',
    medium: 'info',
    high: 'warning',
    urgent: 'danger',
};
export function PriorityBadge({ priority }) {
    return <Badge variant={PRIORITY_VARIANT[priority]}>{PRIORITY_LABELS[priority]}</Badge>;
}
