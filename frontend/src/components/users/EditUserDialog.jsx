import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';
import { useUpdateUser } from '@/hooks/useUsers';
import { useDepartments } from '@/hooks/useDepartments';
import { useToast } from '@/context/ToastContext';
import { useAuth } from '@/context/AuthContext';
import { CATEGORY_LABELS } from '@/utils/labels';
import { TICKET_CATEGORIES } from '@/constants/tickets'
export function EditUserDialog({ user, trigger }) {
    const [open, setOpen] = useState(false);
    const { toast } = useToast();
    const { refreshUser, user: currentUser } = useAuth();
    const updateUser = useUpdateUser(user.id);
    const { data: departments } = useDepartments();
    const [name, setName] = useState(user.name);
    const [isActive, setIsActive] = useState(user.is_active);
    const [isAvailable, setIsAvailable] = useState(user.is_available ?? true);
    const [specializations, setSpecializations] = useState(user.specializations ?? []);
    const [departmentIds, setDepartmentIds] = useState(user.departments?.map((d) => d.id) ?? []);
    const isAgent = user.role === 'support_agent';
    const isSelf = currentUser?.id === user.id;
    const toggleSpecialization = (category) => {
        setSpecializations((prev) => (prev.includes(category) ? prev.filter((c) => c !== category) : [...prev, category]));
    };
    const toggleDepartment = (id) => {
        setDepartmentIds((prev) => (prev.includes(id) ? prev.filter((d) => d !== id) : [...prev, id]));
    };
    const handleSave = async () => {
        try {
            await updateUser.mutateAsync({
                name,
                ...(!isSelf ? { is_active: isActive } : {}),
                ...(isAgent ? { is_available: isAvailable, specializations, department_ids: departmentIds } : {}),
            });
            await refreshUser();
            toast({ title: 'Utilisateur mis à jour', variant: 'success' });
            setOpen(false);
        }
        catch (err) {
            toast({ title: 'Échec de la mise à jour', description: err.message, variant: 'error' });
        }
    };
    return (<Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Modifier {user.name}</DialogTitle>
          <DialogDescription>{user.email}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="edit-name">Nom</Label>
            <Input id="edit-name" value={name} onChange={(e) => setName(e.target.value)}/>
          </div>

          <div className="flex items-center gap-2">
            <Switch id="edit-active" checked={isActive} onCheckedChange={setIsActive} disabled={isSelf}/>
            <Label htmlFor="edit-active">{isSelf ? 'Votre compte reste actif' : 'Compte actif'}</Label>
          </div>

          {isAgent && (<>
              <Separator />
              <div className="flex items-center gap-2">
                <Switch id="edit-available" checked={isAvailable} onCheckedChange={setIsAvailable}/>
                <Label htmlFor="edit-available">Disponible pour assignation automatique</Label>
              </div>

              <div className="space-y-2">
                <Label>Spécialisations</Label>
                <div className="grid grid-cols-2 gap-2">
                  {TICKET_CATEGORIES.map((c) => (<label key={c} className="flex items-center gap-2 text-sm">
                      <Checkbox checked={specializations.includes(c)} onCheckedChange={() => toggleSpecialization(c)}/>
                      {CATEGORY_LABELS[c]}
                    </label>))}
                </div>
              </div>

              <div className="space-y-2">
                <Label>Départements</Label>
                <div className="grid grid-cols-2 gap-2">
                  {departments?.map((d) => (<label key={d.id} className="flex items-center gap-2 text-sm">
                      <Checkbox checked={departmentIds.includes(d.id)} onCheckedChange={() => toggleDepartment(d.id)}/>
                      {d.name}
                    </label>))}
                </div>
              </div>
            </>)}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Annuler
          </Button>
          <Button onClick={handleSave} loading={updateUser.isPending}>
            Enregistrer
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>);
}
