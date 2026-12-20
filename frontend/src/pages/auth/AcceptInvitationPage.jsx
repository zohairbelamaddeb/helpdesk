import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, useParams } from 'react-router-dom';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AuthLayout } from './AuthLayout';
import { authApi } from '@/api/auth.api';
import { useAuth } from '@/context/AuthContext';
import { roleHomeFor } from '@/components/layout/nav-config';
const schema = z
    .object({
    name: z.string().min(2, 'Votre nom est requis'),
    password: z.string().min(8, 'Au moins 8 caractères'),
    password_confirmation: z.string(),
})
    .refine((data) => data.password === data.password_confirmation, {
    message: 'Les mots de passe ne correspondent pas',
    path: ['password_confirmation'],
});
export default function AcceptInvitationPage() {
    const { token } = useParams();
    const navigate = useNavigate();
    const { setSession } = useAuth();
    const [serverError, setServerError] = useState(null);
    const { register, handleSubmit, formState: { errors, isSubmitting }, } = useForm({ resolver: zodResolver(schema) });
    const onSubmit = async (values) => {
        if (!token)
            return;
        setServerError(null);
        try {
            const result = await authApi.acceptInvitation(token, values);
            setSession(result.user, result.token);
            navigate(roleHomeFor(result.user), { replace: true });
        }
        catch (err) {
            setServerError(err.message);
        }
    };
    return (<AuthLayout title="Rejoindre l'équipe" description="Finalisez la création de votre compte">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {serverError && (<Alert variant="destructive">
            <AlertDescription>{serverError}</AlertDescription>
          </Alert>)}

        <div className="space-y-1.5">
          <Label htmlFor="name">Nom complet</Label>
          <Input id="name" placeholder="Jean Dupont" {...register('name')}/>
          {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="password">Mot de passe</Label>
          <Input id="password" type="password" {...register('password')}/>
          {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="password_confirmation">Confirmer le mot de passe</Label>
          <Input id="password_confirmation" type="password" {...register('password_confirmation')}/>
          {errors.password_confirmation && (<p className="text-xs text-destructive">{errors.password_confirmation.message}</p>)}
        </div>

        <Button type="submit" className="w-full" loading={isSubmitting}>
          Activer mon compte
        </Button>
      </form>
    </AuthLayout>);
}
