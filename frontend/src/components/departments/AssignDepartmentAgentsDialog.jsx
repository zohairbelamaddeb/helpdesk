import { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { LoadingBlock } from '@/components/shared/LoadingBlock';
import { useAssignDepartmentAgents } from '@/hooks/useDepartments';
import { useUsersList } from '@/hooks/useUsers';
import { useToast } from '@/context/ToastContext';
export function AssignDepartmentAgentsDialog({ department, trigger }) {
    const [open, setOpen] = useState(false);
    const { toast } = useToast();
    const assignAgents = useAssignDepartmentAgents(department.id);
    // All support agents in the organization (candidates).
    const { data: allAgents, isLoading: loadingAll } = useUsersList({ role: 'support_agent', per_page: 100 });
    // Agents currently in this specific department (to pre-check), only
    // fetched once the dialog is opened.
    const { data: currentAgents, isLoading: loadingCurrent } = useUsersList(open ? { role: 'support_agent', department_id: department.id, per_page: 100 } : { role: 'support_agent', per_page: 0 });
    const [selected, setSelected] = useState([]);
    useEffect(() => {
        if (open && currentAgents) {
            setSelected(currentAgents.data.map((a) => a.id));
        }
    }, [open, currentAgents]);
    const toggle = (id) => {
        setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    };
    const handleSave = async () => {
        try {
            await assignAgents.mutateAsync(selected);
            toast({ title: 'Agents mis à jour', variant: 'success' });
            setOpen(false);
        }
        catch (err) {
            toast({ title: 'Échec de la mise à jour', description: err.message, variant: 'error' });
        }
    };
    const isLoading = loadingAll || loadingCurrent;
    return (<Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Agents du département {department.name}</DialogTitle>
          <DialogDescription>Sélectionnez les agents qui appartiennent à ce département.</DialogDescription>
        </DialogHeader>

        {isLoading ? (<LoadingBlock rows={4}/>) : (<div className="max-h-72 space-y-2 overflow-y-auto scrollbar-thin">
            {allAgents?.data.map((agent) => (<label key={agent.id} className="flex items-center gap-2 rounded-md border border-border p-2 text-sm">
                <Checkbox checked={selected.includes(agent.id)} onCheckedChange={() => toggle(agent.id)}/>
                <span className="flex-1">{agent.name}</span>
                <span className="text-xs text-muted-foreground">{agent.email}</span>
              </label>))}
            {allAgents?.data.length === 0 && (<p className="py-4 text-center text-sm text-muted-foreground">Aucun agent support dans l'organisation.</p>)}
          </div>)}

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Annuler
          </Button>
          <Button onClick={handleSave} loading={assignAgents.isPending}>
            Enregistrer
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>);
}
