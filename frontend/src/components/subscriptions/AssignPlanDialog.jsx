import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { SearchInput } from '@/components/shared/SearchInput';
import { useAssignPlanToOrganization } from '@/hooks/useSubscriptions';
import { useSuperAdminOrganizations } from '@/hooks/useSuperAdmin';
import { useToast } from '@/context/ToastContext';
export function AssignPlanDialog({ plans, trigger }) {
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState('');
    const [organizationId, setOrganizationId] = useState('');
    const [planId, setPlanId] = useState('');
    const { toast } = useToast();
    const assignPlan = useAssignPlanToOrganization();
    // Real organization picker (searchable) instead of asking the admin to
    // type a raw numeric id -- uses the same list endpoint the Organizations
    // page already relies on, only fetched while this dialog is open.
    const { data: organizations, isLoading } = useSuperAdminOrganizations(open ? { search: search || undefined, per_page: 10 } : { per_page: 0 });
    const handleAssign = async () => {
        if (!organizationId || !planId)
            return;
        try {
            await assignPlan.mutateAsync({ organization_id: Number(organizationId), plan_id: Number(planId) });
            toast({ title: 'Plan assigné avec succès', variant: 'success' });
            setOpen(false);
            setOrganizationId('');
            setPlanId('');
            setSearch('');
        }
        catch (err) {
            toast({ title: "Échec de l'assignation", description: err.message, variant: 'error' });
        }
    };
    return (<Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Assigner un plan à une organisation</DialogTitle>
          <DialogDescription>Recherchez l'organisation par son nom, puis choisissez le plan à lui assigner.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label>Organisation</Label>
            <SearchInput value={search} onChange={setSearch} placeholder="Rechercher une organisation..."/>
            <Select value={organizationId} onValueChange={setOrganizationId} disabled={isLoading}>
              <SelectTrigger>
                <SelectValue placeholder="Sélectionner une organisation..."/>
              </SelectTrigger>
              <SelectContent>
                {organizations?.data.map((org) => (<SelectItem key={org.id} value={String(org.id)}>
                    {org.name} ({org.slug})
                  </SelectItem>))}
                {organizations?.data.length === 0 && (<p className="px-2 py-1.5 text-sm text-muted-foreground">Aucun résultat</p>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Plan</Label>
            <Select value={planId} onValueChange={setPlanId}>
              <SelectTrigger>
                <SelectValue placeholder="Sélectionner un plan..."/>
              </SelectTrigger>
              <SelectContent>
                {plans.map((p) => (<SelectItem key={p.id} value={String(p.id)}>
                    {p.display_name}
                  </SelectItem>))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Annuler
          </Button>
          <Button onClick={handleAssign} loading={assignPlan.isPending} disabled={!organizationId || !planId}>
            Assigner
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>);
}
