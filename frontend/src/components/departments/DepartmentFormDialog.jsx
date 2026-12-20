import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { useCreateDepartment, useUpdateDepartment } from '@/hooks/useDepartments';
import { useToast } from '@/context/ToastContext';
import { CATEGORY_LABELS } from '@/utils/labels';
import { TICKET_CATEGORIES } from '@/constants/tickets'
const schema = z.object({
    name: z.string().min(2, 'Le nom est requis').max(255),
    description: z.string().max(2000).optional(),
});
export function DepartmentFormDialog({ department, trigger }) {
    const [open, setOpen] = useState(false);
    const { toast } = useToast();
    const createDepartment = useCreateDepartment();
    const updateDepartment = useUpdateDepartment(department?.id ?? 0);
    const isEdit = !!department;
    const [categories, setCategories] = useState(department?.categories ?? []);
    const { register, handleSubmit, reset, formState: { errors, isSubmitting }, } = useForm({
        resolver: zodResolver(schema),
        defaultValues: { name: department?.name ?? '', description: department?.description ?? '' },
    });
    const handleOpenChange = (next) => {
        setOpen(next);
        if (next) {
            reset({ name: department?.name ?? '', description: department?.description ?? '' });
            setCategories(department?.categories ?? []);
        }
    };
    const toggleCategory = (c) => {
        setCategories((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));
    };
    const onSubmit = async (values) => {
        try {
            if (isEdit) {
                await updateDepartment.mutateAsync({ ...values, categories });
                toast({ title: 'Département mis à jour', variant: 'success' });
            }
            else {
                await createDepartment.mutateAsync({ ...values, categories });
                toast({ title: 'Département créé', variant: 'success' });
            }
            setOpen(false);
        }
        catch (err) {
            toast({ title: 'Échec de l\'enregistrement', description: err.message, variant: 'error' });
        }
    };
    return (<Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Modifier le département' : 'Nouveau département'}</DialogTitle>
          <DialogDescription>
            Les catégories définissent quelles réclamations seront automatiquement routées vers ce département.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="dept-name">Nom</Label>
            <Input id="dept-name" {...register('name')}/>
            {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="dept-description">Description</Label>
            <Textarea id="dept-description" rows={3} {...register('description')}/>
          </div>

          <div className="space-y-2">
            <Label>Catégories gérées</Label>
            <div className="grid grid-cols-2 gap-2">
              {TICKET_CATEGORIES.map((c) => (<label key={c} className="flex items-center gap-2 text-sm">
                  <Checkbox checked={categories.includes(c)} onCheckedChange={() => toggleCategory(c)}/>
                  {CATEGORY_LABELS[c]}
                </label>))}
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Annuler
            </Button>
            <Button type="submit" loading={isSubmitting}>
              {isEdit ? 'Enregistrer' : 'Créer'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>);
}
