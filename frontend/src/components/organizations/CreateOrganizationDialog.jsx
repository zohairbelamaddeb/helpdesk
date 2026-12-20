import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useCreateOrganization } from '@/hooks/useSuperAdmin';
import { useToast } from '@/context/ToastContext';
const schema = z.object({
    name: z.string().min(2, 'Le nom est requis'),
    admin_name: z.string().min(2, "Le nom de l'administrateur est requis"),
    admin_email: z.string().email('Adresse email invalide'),
    password: z.string().min(8, 'Au moins 8 caractères'),
});
export function CreateOrganizationDialog({ trigger }) {
    const [open, setOpen] = useState(false);
    const { toast } = useToast();
    const createOrganization = useCreateOrganization();
    const { register, handleSubmit, reset, formState: { errors, isSubmitting }, } = useForm({ resolver: zodResolver(schema) });
    const onSubmit = async (values) => {
        try {
            await createOrganization.mutateAsync(values);
            toast({ title: 'Organisation créée', variant: 'success' });
            setOpen(false);
            reset();
        }
        catch (err) {
            toast({ title: 'Échec de la création', description: err.message, variant: 'error' });
        }
    };
    return (<Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Créer une organisation</DialogTitle>
          <DialogDescription>Crée l'organisation ainsi que son premier compte Administrateur.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="org-name">Nom de l'organisation</Label>
            <Input id="org-name" {...register('name')}/>
            {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="admin-name">Nom de l'administrateur</Label>
            <Input id="admin-name" {...register('admin_name')}/>
            {errors.admin_name && <p className="text-xs text-destructive">{errors.admin_name.message}</p>}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="admin-email">Email de l'administrateur</Label>
            <Input id="admin-email" type="email" {...register('admin_email')}/>
            {errors.admin_email && <p className="text-xs text-destructive">{errors.admin_email.message}</p>}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="password">Mot de passe initial</Label>
            <Input id="password" type="password" {...register('password')}/>
            {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Annuler
            </Button>
            <Button type="submit" loading={isSubmitting}>
              Créer
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>);
}
