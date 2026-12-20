import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AuthLayout } from './AuthLayout';
import { AuthError } from './AuthError';
import { useAuth } from '@/context/AuthContext';
const schema = z
    .object({
    organization_name: z.string().min(2, "Le nom de l'organisation est requis"),
    admin_name: z.string().min(2, 'Votre nom est requis'),
    admin_email: z.string().email('Adresse email invalide'),
    password: z.string().min(8, 'Au moins 8 caractères'),
    password_confirmation: z.string(),
})
    .refine((data) => data.password === data.password_confirmation, {
    message: 'Les mots de passe ne correspondent pas',
    path: ['password_confirmation'],
});
export default function RegisterOrganizationPage() {
    const { registerOrganization } = useAuth();
    const navigate = useNavigate();
    const [serverError, setServerError] = useState(null);
    const { register, handleSubmit, setError, formState: { errors, isSubmitting }, } = useForm({ resolver: zodResolver(schema) });
    const onSubmit = async (values) => {
        setServerError(null);
        try {
            const user = await registerOrganization(values);
            navigate(user.role === 'company_admin' ? '/admin' : '/', { replace: true });
        }
        catch (err) {
            const apiError = err;
            if (apiError.fieldErrors) {
                Object.entries(apiError.fieldErrors).forEach(([field, messages]) => {
                    setError(field, { message: messages[0] });
                });
            }
            else {
                setServerError(apiError);
            }
        }
    };
    return (<AuthLayout title="Créer votre organisation" description="Démarrez avec le plan Gratuit — vous pourrez changer de plan à tout moment" footer={<>
          Déjà inscrit ?{' '}
          <Link to="/login" className="font-semibold text-brand-700 hover:text-brand-900 hover:underline">
            Se connecter
          </Link>
        </>}>
      <form onSubmit={handleSubmit(onSubmit)} className="auth-form space-y-4">
        <AuthError error={serverError} />

        <div className="space-y-1.5">
          <Label htmlFor="organization_name">Nom de l'organisation</Label>
          <Input id="organization_name" autoComplete="organization" placeholder="Acme Corp" {...register('organization_name')}/>
          {errors.organization_name && <p className="text-xs text-destructive">{errors.organization_name.message}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="admin_name">Votre nom</Label>
          <Input id="admin_name" autoComplete="name" placeholder="Jean Dupont" {...register('admin_name')}/>
          {errors.admin_name && <p className="text-xs text-destructive">{errors.admin_name.message}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="admin_email">Email professionnel</Label>
          <Input id="admin_email" type="email" autoComplete="email" placeholder="jean@acme.com" {...register('admin_email')}/>
          {errors.admin_email && <p className="text-xs text-destructive">{errors.admin_email.message}</p>}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="password">Mot de passe</Label>
            <Input id="password" type="password" autoComplete="new-password" {...register('password')}/>
            {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="password_confirmation">Confirmer</Label>
            <Input id="password_confirmation" type="password" autoComplete="new-password" {...register('password_confirmation')}/>
            {errors.password_confirmation && (<p className="text-xs text-destructive">{errors.password_confirmation.message}</p>)}
          </div>
        </div>

        <Button type="submit" className="w-full" loading={isSubmitting}>
          Créer mon organisation
        </Button>
      </form>
    </AuthLayout>);
}
