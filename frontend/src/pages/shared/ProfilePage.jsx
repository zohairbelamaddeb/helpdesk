import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { PageHeader } from '@/components/shared/PageHeader';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { useUpdateProfile } from '@/hooks/useUsers';
import { ROLE_LABELS } from '@/utils/labels';
import { formatDate } from '@/utils/formatters';
const profileSchema = z.object({
    name: z.string().min(2, 'Le nom est requis'),
    phone: z.string().optional(),
});
const passwordSchema = z
    .object({
    current_password: z.string().min(1, 'Mot de passe actuel requis'),
    password: z.string().min(8, 'Au moins 8 caractères'),
    password_confirmation: z.string(),
})
    .refine((data) => data.password === data.password_confirmation, {
    message: 'Les mots de passe ne correspondent pas',
    path: ['password_confirmation'],
});
export default function ProfilePage() {
    const { user, setUser } = useAuth();
    const { toast } = useToast();
    const updateProfile = useUpdateProfile();
    const profileForm = useForm({
        resolver: zodResolver(profileSchema),
        values: { name: user?.name ?? '', phone: user?.phone ?? '' },
    });
    const passwordForm = useForm({ resolver: zodResolver(passwordSchema) });
    if (!user)
        return null;
    const onSaveProfile = async (values) => {
        try {
            const updated = await updateProfile.mutateAsync(values);
            setUser(updated);
            toast({ title: 'Profil mis à jour', variant: 'success' });
        }
        catch (err) {
            toast({ title: 'Échec de la mise à jour', description: err.message, variant: 'error' });
        }
    };
    const onChangePassword = async (values) => {
        try {
            await updateProfile.mutateAsync(values);
            passwordForm.reset();
            toast({ title: 'Mot de passe mis à jour', variant: 'success' });
        }
        catch (err) {
            const apiError = err;
            if (apiError.fieldErrors) {
                Object.entries(apiError.fieldErrors).forEach(([field, messages]) => passwordForm.setError(field, { message: messages[0] }));
            }
            else {
                toast({ title: 'Échec de la mise à jour', description: apiError.message, variant: 'error' });
            }
        }
    };
    return (<div className="space-y-6">
      <PageHeader title="Mon profil" description="Gérez vos informations personnelles et votre mot de passe"/>

      <Card>
        <CardHeader>
          <CardTitle>Informations du compte</CardTitle>
          <CardDescription>
            {ROLE_LABELS[user.role]} · Membre depuis {formatDate(user.created_at, 'd MMM yyyy')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={user.is_active ? 'success' : 'neutral'}>{user.is_active ? 'Actif' : 'Inactif'}</Badge>
            <Badge variant={user.email_verified_at ? 'success' : 'warning'}>
              {user.email_verified_at ? 'Email vérifié' : 'Email non vérifié'}
            </Badge>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Informations personnelles</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={profileForm.handleSubmit(onSaveProfile)} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="name">Nom complet</Label>
                <Input id="name" {...profileForm.register('name')}/>
                {profileForm.formState.errors.name && (<p className="text-xs text-destructive">{profileForm.formState.errors.name.message}</p>)}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <Input id="email" value={user.email} disabled/>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="phone">Téléphone</Label>
                <Input id="phone" placeholder="+33 6 12 34 56 78" {...profileForm.register('phone')}/>
              </div>
            </div>
            <Button type="submit" loading={profileForm.formState.isSubmitting}>
              Enregistrer
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Changer le mot de passe</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={passwordForm.handleSubmit(onChangePassword)} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="current_password">Mot de passe actuel</Label>
                <Input id="current_password" type="password" {...passwordForm.register('current_password')}/>
                {passwordForm.formState.errors.current_password && (<p className="text-xs text-destructive">{passwordForm.formState.errors.current_password.message}</p>)}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="new_password">Nouveau mot de passe</Label>
                <Input id="new_password" type="password" {...passwordForm.register('password')}/>
                {passwordForm.formState.errors.password && (<p className="text-xs text-destructive">{passwordForm.formState.errors.password.message}</p>)}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="password_confirmation">Confirmer</Label>
                <Input id="password_confirmation" type="password" {...passwordForm.register('password_confirmation')}/>
                {passwordForm.formState.errors.password_confirmation && (<p className="text-xs text-destructive">
                    {passwordForm.formState.errors.password_confirmation.message}
                  </p>)}
              </div>
            </div>
            <Separator />
            <Button type="submit" loading={passwordForm.formState.isSubmitting}>
              Mettre à jour le mot de passe
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>);
}
