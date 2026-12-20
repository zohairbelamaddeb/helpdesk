import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AuthLayout } from './AuthLayout';
import { AuthError } from './AuthError';
import { authApi } from '@/api/auth.api';
const schema = z.object({ email: z.string().email('Adresse email invalide') });
export default function ForgotPasswordPage() {
    const [serverError, setServerError] = useState(null);
    const [sent, setSent] = useState(false);
    const { register, handleSubmit, formState: { errors, isSubmitting }, } = useForm({ resolver: zodResolver(schema) });
    const onSubmit = async (values) => {
        setServerError(null);
        try {
            await authApi.forgotPassword(values.email);
            setSent(true);
        }
        catch (err) {
            setServerError(err);
        }
    };
    return (<AuthLayout title="Mot de passe oublié" description="Nous vous enverrons un lien de réinitialisation" footer={<Link to="/login" className="font-semibold text-brand-700 hover:text-brand-900 hover:underline">
          Retour à la connexion
        </Link>}>
      {sent ? (<Alert variant="success">
          <CheckCircle2 className="h-4 w-4"/>
          <AlertDescription>
            Si un compte existe avec cette adresse, un email contenant les instructions de réinitialisation vient de
            vous être envoyé.
          </AlertDescription>
        </Alert>) : (<form onSubmit={handleSubmit(onSubmit)} className="auth-form space-y-4">
          <AuthError error={serverError} />
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" autoComplete="email" placeholder="vous@entreprise.com" {...register('email')}/>
            {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
          </div>
          <Button type="submit" className="w-full" loading={isSubmitting}>
            Envoyer le lien
          </Button>
        </form>)}
    </AuthLayout>);
}
