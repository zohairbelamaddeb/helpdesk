import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AuthLayout } from './AuthLayout';
import { authApi } from '@/api/auth.api';
const schema = z
    .object({
    password: z.string().min(8, 'Au moins 8 caractères'),
    password_confirmation: z.string(),
})
    .refine((data) => data.password === data.password_confirmation, {
    message: 'Les mots de passe ne correspondent pas',
    path: ['password_confirmation'],
});
export default function ResetPasswordPage() {
    const [params] = useSearchParams();
    const navigate = useNavigate();
    const [serverError, setServerError] = useState(null);
    const token = params.get('token') ?? '';
    const email = params.get('email') ?? '';
    const { register, handleSubmit, formState: { errors, isSubmitting }, } = useForm({ resolver: zodResolver(schema) });
    const onSubmit = async (values) => {
        setServerError(null);
        try {
            await authApi.resetPassword({ token, email, ...values });
            navigate('/login', { replace: true, state: { passwordReset: true } });
        }
        catch (err) {
            setServerError(err.message);
        }
    };
    if (!token || !email) {
        return (<AuthLayout title="Lien invalide">
        <Alert variant="destructive">
          <AlertDescription>
            Ce lien de réinitialisation est invalide ou incomplet. Veuillez en demander un nouveau.
          </AlertDescription>
        </Alert>
        <Link to="/forgot-password" className="mt-4 block text-center text-sm text-primary hover:underline">
          Demander un nouveau lien
        </Link>
      </AuthLayout>);
    }
    return (<AuthLayout title="Nouveau mot de passe" description={`Pour le compte ${email}`}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {serverError && (<Alert variant="destructive">
            <AlertDescription>{serverError}</AlertDescription>
          </Alert>)}
        <div className="space-y-1.5">
          <Label htmlFor="password">Nouveau mot de passe</Label>
          <Input id="password" type="password" {...register('password')}/>
          {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="password_confirmation">Confirmer le mot de passe</Label>
          <Input id="password_confirmation" type="password" {...register('password_confirmation')}/>
          {errors.password_confirmation && (<p className="text-xs text-destructive">{errors.password_confirmation.message}</p>)}
        </div>
        <Button type="submit" className="w-full" loading={isSubmitting}>
          Réinitialiser le mot de passe
        </Button>
      </form>
    </AuthLayout>);
}
