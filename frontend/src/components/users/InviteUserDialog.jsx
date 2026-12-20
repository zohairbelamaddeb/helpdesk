import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useCreateInvitation } from '@/hooks/useInvitations';
import { useDepartments } from '@/hooks/useDepartments';
import { useToast } from '@/context/ToastContext';
const schema = z.object({
    email: z.string().email('Adresse email invalide'),
    department_id: z.string().optional(),
});
export function InviteUserDialog({ trigger }) {
    const [open, setOpen] = useState(false);
    const { toast } = useToast();
    const createInvitation = useCreateInvitation();
    const { data: departments } = useDepartments();
    const { register, handleSubmit, watch, setValue, reset, formState: { errors, isSubmitting }, } = useForm({ resolver: zodResolver(schema) });
    const onSubmit = async (values) => {
        try {
            await createInvitation.mutateAsync({
                email: values.email,
                role: 'support_agent',
                department_id: values.department_id ? Number(values.department_id) : undefined,
            });
            toast({ title: 'Invitation envoyée', description: `Un email a été envoyé à ${values.email}`, variant: 'success' });
            setOpen(false);
            reset();
        }
        catch (err) {
            toast({ title: "Échec de l'invitation", description: err.message, variant: 'error' });
        }
    };
    return (<Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Inviter un membre</DialogTitle>
          <DialogDescription>Invitez un agent support à rejoindre votre organisation. Votre compte reste l'unique compte administrateur.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="email">Adresse email</Label>
            <Input id="email" type="email" placeholder="agent@entreprise.com" {...register('email')}/>
            {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
          </div>

          <div className="space-y-1.5">
              <Label>Département (facultatif)</Label>
              <Select value={watch('department_id')} onValueChange={(v) => setValue('department_id', v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Aucun département"/>
                </SelectTrigger>
                <SelectContent>
                  {departments?.map((d) => (<SelectItem key={d.id} value={String(d.id)}>
                      {d.name}
                    </SelectItem>))}
                </SelectContent>
              </Select>
            </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Annuler
            </Button>
            <Button type="submit" loading={isSubmitting}>
              Envoyer l'invitation
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>);
}
