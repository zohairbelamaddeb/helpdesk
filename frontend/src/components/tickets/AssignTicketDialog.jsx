import { useState } from 'react';
import { UserCog } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAssignTicket } from '@/hooks/useTickets';
import { useUsersList } from '@/hooks/useUsers';
import { useToast } from '@/context/ToastContext';
export function AssignTicketDialog({ ticket }) {
    const [open, setOpen] = useState(false);
    const [agentId, setAgentId] = useState('');
    const { data: agents, isLoading } = useUsersList({ role: 'support_agent', per_page: 100 });
    const assignTicket = useAssignTicket(ticket.id);
    const { toast } = useToast();
    const handleAssign = async () => {
        if (!agentId)
            return;
        try {
            await assignTicket.mutateAsync(Number(agentId));
            toast({ title: 'Réclamation attribuée avec succès', variant: 'success' });
            setOpen(false);
        }
        catch (err) {
            toast({ title: "Échec de l'assignation", description: err.message, variant: 'error' });
        }
    };
    return (<Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="w-full">
          <UserCog className="h-4 w-4"/>
          {ticket.assigned_agent ? 'Réassigner' : 'Assigner'}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{ticket.assigned_agent ? 'Réattribuer la réclamation' : 'Attribuer la réclamation'}</DialogTitle>
          <DialogDescription>Choisissez un agent support pour la réclamation {ticket.reference}.</DialogDescription>
        </DialogHeader>

        <Select value={agentId} onValueChange={setAgentId} disabled={isLoading}>
          <SelectTrigger>
            <SelectValue placeholder="Sélectionner un agent..."/>
          </SelectTrigger>
          <SelectContent>
            {agents?.data.map((agent) => (<SelectItem key={agent.id} value={String(agent.id)}>
                {agent.name} {agent.active_tickets_count !== undefined && `(${agent.active_tickets_count} réclamations actives)`}
              </SelectItem>))}
          </SelectContent>
        </Select>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Annuler
          </Button>
          <Button onClick={handleAssign} loading={assignTicket.isPending} disabled={!agentId}>
            Confirmer
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>);
}
