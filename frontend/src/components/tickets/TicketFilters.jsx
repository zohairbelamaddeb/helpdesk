import { SearchInput } from '@/components/shared/SearchInput';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';
import { CATEGORY_LABELS, PRIORITY_LABELS, STATUS_LABELS } from '@/utils/labels';
import { TICKET_CATEGORIES, TICKET_PRIORITIES, TICKET_STATUSES } from '@/constants/tickets'
import { useDepartments } from '@/hooks/useDepartments';
const ALL = '__all__';
export function TicketFilters({ value, onChange, showDepartmentFilter = false }) {
    const { data: departments } = useDepartments();
    const hasActiveFilters = !!(value.status || value.priority || value.category || value.search || value.department_id);
    return (<div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
      <SearchInput value={value.search ?? ''} onChange={(search) => onChange({ ...value, search: search || undefined, page: 1 })} placeholder="Rechercher par titre ou référence..." className="w-full sm:w-64"/>

      <Select value={value.status ?? ALL} onValueChange={(v) => onChange({ ...value, status: v === ALL ? undefined : v, page: 1 })}>
        <SelectTrigger className="w-full sm:w-44">
          <SelectValue placeholder="Statut"/>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>Tous les statuts</SelectItem>
          {TICKET_STATUSES.map((s) => (<SelectItem key={s} value={s}>
              {STATUS_LABELS[s]}
            </SelectItem>))}
        </SelectContent>
      </Select>

      <Select value={value.priority ?? ALL} onValueChange={(v) => onChange({ ...value, priority: v === ALL ? undefined : v, page: 1 })}>
        <SelectTrigger className="w-full sm:w-40">
          <SelectValue placeholder="Priorité"/>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>Toutes priorités</SelectItem>
          {TICKET_PRIORITIES.map((p) => (<SelectItem key={p} value={p}>
              {PRIORITY_LABELS[p]}
            </SelectItem>))}
        </SelectContent>
      </Select>

      <Select value={value.category ?? ALL} onValueChange={(v) => onChange({ ...value, category: v === ALL ? undefined : v, page: 1 })}>
        <SelectTrigger className="w-full sm:w-48">
          <SelectValue placeholder="Catégorie"/>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>Toutes catégories</SelectItem>
          {TICKET_CATEGORIES.map((c) => (<SelectItem key={c} value={c}>
              {CATEGORY_LABELS[c]}
            </SelectItem>))}
        </SelectContent>
      </Select>

      {showDepartmentFilter && (<Select value={value.department_id ? String(value.department_id) : ALL} onValueChange={(v) => onChange({ ...value, department_id: v === ALL ? undefined : Number(v), page: 1 })}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Département"/>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Tous les départements</SelectItem>
            {departments?.map((d) => (<SelectItem key={d.id} value={String(d.id)}>
                {d.name}
              </SelectItem>))}
          </SelectContent>
        </Select>)}

      {hasActiveFilters && (<Button variant="ghost" size="sm" onClick={() => onChange({ sort: value.sort, per_page: value.per_page })}>
          <X className="h-3.5 w-3.5"/>
          Réinitialiser
        </Button>)}
    </div>);
}
