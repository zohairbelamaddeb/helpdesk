import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AuthLayout } from './AuthLayout';
import { AuthError } from './AuthError';
import { useAuth } from '@/context/AuthContext';
import { roleHomeFor } from '@/components/layout/nav-config';
const schema = z.object({
    organization_slug: z.string().optional(),
    email: z.string().min(1, "L'email est requis").email('Adresse email invalide'),
    password: z.string().min(1, 'Le mot de passe est requis'),
});
export default function LoginPage() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [searchParams] = useSearchParams();
    const portalOrganizationSlug = searchParams.get('organization_slug')?.trim().toLowerCase() ?? '';
    const continueToComplaint = searchParams.get('next') === 'ticket';
    const registerClientUrl = portalOrganizationSlug
        ? `/register-client?organization_slug=${encodeURIComponent(portalOrganizationSlug)}${continueToComplaint ? '&next=ticket' : ''}`
        : '/register-client';
    const [serverError, setServerError] = useState(null);
    const [isSuperAdminLogin, setIsSuperAdminLogin] = useState(false);
    const { register, handleSubmit, formState: { errors, isSubmitting }, } = useForm({
        resolver: zodResolver(schema),
        defaultValues: { organization_slug: portalOrganizationSlug },
    });
    const onSubmit = async (values) => {
        setServerError(null);
        try {
            const user = await login({
                organization_slug: isSuperAdminLogin ? undefined : (portalOrganizationSlug || values.organization_slug),
                email: values.email,
                password: values.password,
            });
            const redirectTo = continueToComplaint && user.role === 'client'
                ? '/client/tickets/new'
                : location.state?.from?.pathname;
            navigate(redirectTo ?? roleHomeFor(user), { replace: true });
        }
        catch (err) {
            setServerError(err);
        }
    };
    return (<AuthLayout title="Connexion" description="Accédez à votre espace HelpDesk" footer={portalOrganizationSlug ? <>
          Pas encore de compte ?{' '}
          <Link to={registerClientUrl} className="font-semibold text-brand-700 hover:text-brand-900 hover:underline">Créer un compte client</Link>
        </> : <>
          Pas encore de compte ?{' '}
          <Link to="/register" className="font-semibold text-brand-700 hover:text-brand-900 hover:underline">Créer une organisation</Link>
        </>}>
      <form onSubmit={handleSubmit(onSubmit)} className="auth-form space-y-4">
        <AuthError error={serverError} />

        {!isSuperAdminLogin && (portalOrganizationSlug
            ? <div className="rounded-xl border border-brand-100 bg-brand-50/70 px-3.5 py-3">
                <p className="text-xs font-medium text-stone-500">Connexion à l’espace</p>
                <p className="mt-0.5 text-sm font-semibold text-brand-900">{portalOrganizationSlug}</p>
              </div>
            : <div className="space-y-1.5">
                <Label htmlFor="organization_slug">Identifiant de l'organisation</Label>
                <Input id="organization_slug" autoComplete="organization" placeholder="Ex. acme-corp" {...register('organization_slug')}/>
              </div>)}

        {!isSuperAdminLogin && <p className="-mt-2 text-xs leading-5 text-stone-500">
          Administrateur ou agent support : utilisez le même formulaire. Votre espace s’ouvre selon votre rôle.
        </p>}

        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" autoComplete="email" placeholder="vous@entreprise.com" {...register('email')}/>
          {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="password">Mot de passe</Label>
          <Input id="password" type="password" autoComplete="current-password" placeholder="••••••••" {...register('password')}/>
          {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
        </div>

        <div className="flex items-center justify-between text-sm">
          {!portalOrganizationSlug && <button type="button" onClick={() => setIsSuperAdminLogin((v) => !v)} className="text-muted-foreground hover:text-foreground hover:underline">
              {isSuperAdminLogin ? 'Connexion à une organisation' : 'Connexion Super Admin'}
            </button>}
          <Link to="/forgot-password" className="text-primary hover:underline">
            Mot de passe oublié ?
          </Link>
        </div>

        <Button type="submit" className="w-full" loading={isSubmitting}>
          Se connecter
        </Button>
      </form>

      {!portalOrganizationSlug && <p className="mt-5 text-center text-sm text-stone-500">
        Vous êtes un client souhaitant créer un compte ?{' '}
        <Link to={registerClientUrl} className="font-semibold text-brand-700 hover:text-brand-900 hover:underline">
          Inscrivez-vous ici
        </Link>
      </p>}
    </AuthLayout>);
}
