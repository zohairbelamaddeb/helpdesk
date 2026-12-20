import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AuthLayout } from './AuthLayout';
import { AuthError } from './AuthError';
import { useAuth } from '@/context/AuthContext';
const schema = z
    .object({
    organization_slug: z.string().min(1, "L'identifiant de l'organisation est requis"),
    name: z.string().min(2, 'Votre nom est requis'),
    email: z.string().email('Adresse email invalide'),
    password: z.string().min(8, 'Au moins 8 caractères'),
    password_confirmation: z.string(),
})
    .refine((data) => data.password === data.password_confirmation, {
    message: 'Les mots de passe ne correspondent pas',
    path: ['password_confirmation'],
});
export default function RegisterClientPage() {
    const { registerClient } = useAuth();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const portalOrganizationSlug = searchParams.get('organization_slug')?.trim().toLowerCase() ?? '';
    const continueToComplaint = searchParams.get('next') === 'ticket';
    const loginUrl = portalOrganizationSlug
        ? `/login?organization_slug=${encodeURIComponent(portalOrganizationSlug)}${continueToComplaint ? '&next=ticket' : ''}`
        : '/login';
    const [serverError, setServerError] = useState(null);
    const { register, handleSubmit, setError, formState: { errors, isSubmitting }, } = useForm({
        resolver: zodResolver(schema),
        defaultValues: { organization_slug: portalOrganizationSlug },
    });
    const onSubmit = async (values) => {
        setServerError(null);
        try {
            await registerClient(values);
            navigate(continueToComplaint ? '/client/tickets/new' : '/client', { replace: true });
        }
        catch (err) {
            const apiError = err;
            if (apiError.fieldErrors) {
                Object.entries(apiError.fieldErrors).forEach(([field, messages]) => {
                    const message = field === 'organization_slug' && /selected organization slug/i.test(messages[0])
                        ? "Cet identifiant d'entreprise est introuvable. Demandez le code exact à son administrateur."
                        : messages[0];
                    setError(field, { message });
                });
            }
            else {
                setServerError(apiError);
            }
        }
    };
    return (<AuthLayout title="Créer un compte client" description="Rejoignez l'espace support de votre entreprise" footer={<>
          Déjà inscrit ?{' '}
          <Link to={loginUrl} className="font-semibold text-brand-700 hover:text-brand-900 hover:underline">
            Se connecter
          </Link>
        </>}>
      <form onSubmit={handleSubmit(onSubmit)} className="auth-form space-y-4">
        <AuthError error={serverError} />

        <div className="space-y-1.5">
          {portalOrganizationSlug
              ? <div className="mb-2 flex items-center justify-between rounded-xl border border-brand-100 bg-brand-50/70 px-3.5 py-3">
                  <div><p className="text-xs font-medium text-stone-500">Votre espace support</p><p className="mt-0.5 text-sm font-semibold text-brand-900">{portalOrganizationSlug}</p></div>
                  <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-medium text-brand-700">Entreprise vérifiée</span>
                </div>
              : <>
                  <Label htmlFor="organization_slug">Code de votre entreprise</Label>
                  <Input id="organization_slug" autoComplete="organization" placeholder="Ex. acme-corp" aria-invalid={!!errors.organization_slug} {...register('organization_slug', { setValueAs: (value) => value.trim().toLowerCase() })}/>
                  <p className="text-xs leading-5 text-stone-500">Demandez ce code à l’administrateur de votre espace HelpDesk.</p>
                  {errors.organization_slug && <p className="text-xs text-destructive">{errors.organization_slug.message}</p>}
                </>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="name">Nom complet</Label>
          <Input id="name" autoComplete="name" placeholder="Marie Martin" {...register('name')}/>
          {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" autoComplete="email" placeholder="marie@exemple.com" {...register('email')}/>
          {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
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
          Créer mon compte
        </Button>
        <p className="text-center text-xs leading-5 text-stone-500">
          Votre entreprise n’a pas encore d’espace ?{' '}
          <Link to="/register" className="font-semibold text-brand-700 hover:text-brand-900 hover:underline">Créer un espace entreprise</Link>
        </p>
      </form>
    </AuthLayout>);
}
