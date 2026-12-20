import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
const TONE_STYLES = {
    default: 'bg-brand-50 text-brand-700',
    success: 'bg-success-50 text-success-600',
    warning: 'bg-warning-50 text-warning-600',
    danger: 'bg-danger-50 text-danger-600',
    info: 'bg-info-50 text-info-600',
};
export function StatCard({ label, value, icon: Icon, tone = 'default', hint }) {
    return (<Card>
      <CardContent className="flex items-start justify-between gap-3 pt-5">
        <div className="min-w-0">
          <p className="text-[13px] font-medium text-[#66758b]">{label}</p>
          <p className="mt-2 text-3xl font-semibold tracking-tight text-[#252b34]">{value}</p>
          {hint && <p className="mt-1.5 text-xs text-[#66758b]">{hint}</p>}
        </div>
        <div className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ring-1 ring-inset ring-black/[0.03]', TONE_STYLES[tone])}>
          <Icon className="h-5 w-5"/>
        </div>
      </CardContent>
    </Card>);
}
