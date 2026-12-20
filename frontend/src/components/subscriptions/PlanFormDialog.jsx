import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useCreatePlan, useUpdatePlan } from '@/hooks/useSubscriptions';
import { useToast } from '@/context/ToastContext';
export function PlanFormDialog({ plan, trigger }) {
    const [open, setOpen] = useState(false);
    const { toast } = useToast();
    const createPlan = useCreatePlan();
    const updatePlan = useUpdatePlan(plan?.id ?? 0);
    const isEdit = !!plan;
    const { register, handleSubmit, watch, setValue, reset, formState } = useForm({
        defaultValues: {
            name: plan?.name ?? 'free',
            display_name: plan?.display_name ?? '',
            max_agents: plan?.max_agents?.toString() ?? '',
            monthly_ticket_limit: plan?.monthly_ticket_limit?.toString() ?? '',
            price_monthly: plan?.price_monthly?.toString() ?? '0',
        },
    });
    const handleOpenChange = (next) => {
        setOpen(next);
        if (next) {
            reset({
                name: plan?.name ?? 'free',
                display_name: plan?.display_name ?? '',
                max_agents: plan?.max_agents?.toString() ?? '',
                monthly_ticket_limit: plan?.monthly_ticket_limit?.toString() ?? '',
                price_monthly: plan?.price_monthly?.toString() ?? '0',
            });
        }
    };
    const onSubmit = async (values) => {
        try {
            const payload = {
                display_name: values.display_name,
                max_agents: values.max_agents ? Number(values.max_agents) : null,
                monthly_ticket_limit: values.monthly_ticket_limit ? Number(values.monthly_ticket_limit) : null,
                price_monthly: Number(values.price_monthly),
            };
            if (isEdit) {
                await updatePlan.mutateAsync(payload);
                toast({ title: 'Plan mis à jour', variant: 'success' });
            }
            else {
                await createPlan.mutateAsync({ name: values.name, ...payload });
                toast({ title: 'Plan créé', variant: 'success' });
            }
            setOpen(false);
        }
        catch (err) {
            toast({ title: "Échec de l'enregistrement", description: err.message, variant: 'error' });
        }
    };
    return (<Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Modifier le plan' : 'Nouveau plan'}</DialogTitle>
          <DialogDescription>Définissez les limites et le tarif de ce plan d'abonnement.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {!isEdit && (<div className="space-y-1.5">
              <Label>Identifiant du plan</Label>
              <Select value={watch('name')} onValueChange={(v) => setValue('name', v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="free">free</SelectItem>
                  <SelectItem value="pro">pro</SelectItem>
                  <SelectItem value="enterprise">enterprise</SelectItem>
                </SelectContent>
              </Select>
            </div>)}
          <div className="space-y-1.5">
            <Label htmlFor="display_name">Nom affiché</Label>
            <Input id="display_name" {...register('display_name', { required: true })}/>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="max_agents">Max agents (vide = illimité)</Label>
              <Input id="max_agents" type="number" {...register('max_agents')}/>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="monthly_ticket_limit">Réclamations/mois (vide = illimité)</Label>
              <Input id="monthly_ticket_limit" type="number" {...register('monthly_ticket_limit')}/>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="price_monthly">Prix mensuel (€)</Label>
            <Input id="price_monthly" type="number" step="0.01" {...register('price_monthly', { required: true })}/>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Annuler
            </Button>
            <Button type="submit" loading={formState.isSubmitting}>
              {isEdit ? 'Enregistrer' : 'Créer'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>);
}
