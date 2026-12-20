import { useQuery } from '@tanstack/react-query';
import { ArrowRight, CheckCircle2, LifeBuoy, LockKeyhole, MessageSquareText, Ticket } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { organizationsApi } from '@/api/organizations.api';
import { API_ASSET_BASE_URL } from '@/api/axios';
import { Button } from '@/components/ui/button';
import { ErrorState } from '@/components/shared/ErrorState';
import { useAuth } from '@/context/AuthContext';

export default function ClientPortalPage() {
    const { organizationSlug = '' } = useParams();
    const { user } = useAuth();
    const portalQuery = useQuery({
        queryKey: ['public-portal', organizationSlug],
        queryFn: () => organizationsApi.getPublicPortal(organizationSlug),
        enabled: Boolean(organizationSlug),
        retry: 1,
    });

    if (portalQuery.isLoading) {
        return (
          <main className="grid min-h-screen place-items-center bg-stone-50 px-5">
            <div className="flex items-center gap-3 text-sm text-stone-500">
              <span className="h-5 w-5 animate-spin rounded-full border-2 border-brand-200 border-t-brand-700" />
              Chargement de l’espace entreprise…
            </div>
          </main>
        );
    }

    if (portalQuery.isError || !portalQuery.data) {
        return (
          <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center gap-5 bg-stone-50 px-5">
            <ErrorState
              message="Cet espace de support est introuvable ou temporairement indisponible. Vérifiez le lien fourni par l’entreprise."
              onRetry={() => portalQuery.refetch()}
            />
            <Link to="/login" className="text-center text-sm font-medium text-brand-700 hover:underline">Retour à la connexion</Link>
          </main>
        );
    }

    const organization = portalQuery.data;
    const sameOrganization = user?.organization_id === organization.id;
    const clientIsSignedIn = user?.role === 'client' && sameOrganization;
    const signUpUrl = `/register-client?organization_slug=${encodeURIComponent(organization.slug)}&next=ticket`;
    const loginUrl = `/login?organization_slug=${encodeURIComponent(organization.slug)}&next=ticket`;
    const logoUrl = organization.logo_path
        ? `${API_ASSET_BASE_URL}/${organization.logo_path.replace(/^\//, '')}`
        : null;

    return (
      <main className="min-h-screen overflow-hidden bg-[#f8fafc] text-stone-900">
        <header className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-5 sm:px-8 lg:px-10">
          <Link to={`/portal/${organization.slug}`} className="flex items-center gap-2.5 font-semibold tracking-tight text-brand-950">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-900 text-white"><LifeBuoy className="h-5 w-5" /></span>
            <span>HelpDesk</span>
          </Link>
          {clientIsSignedIn
              ? <Link to="/client/tickets" className="text-sm font-medium text-stone-600 transition hover:text-brand-800">Mes réclamations <span className="text-brand-700">→</span></Link>
              : <Link to={loginUrl} className="text-sm font-medium text-stone-600 transition hover:text-brand-800">
                  Vous avez déjà un compte ? <span className="text-brand-700">Se connecter</span>
                </Link>}
        </header>

        <section className="relative mx-auto grid min-h-[calc(100vh-76px)] w-full max-w-7xl items-center gap-12 px-5 pb-16 pt-8 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:px-10 lg:pb-20">
          <div className="pointer-events-none absolute -left-48 top-12 h-[30rem] w-[30rem] rounded-full bg-brand-200/40 blur-3xl" />
          <div className="pointer-events-none absolute -right-40 bottom-0 h-[28rem] w-[28rem] rounded-full bg-brand-100/60 blur-3xl" />

          <div className="relative max-w-2xl">
            <div className="mb-7 flex items-center gap-3">
              <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
                {logoUrl
                    ? <img src={logoUrl} alt={organization.name} className="h-full w-full object-contain p-1" />
                    : <LifeBuoy className="h-7 w-7 text-brand-700" />}
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">Espace support officiel</p>
                <h1 className="mt-1 text-lg font-semibold tracking-tight text-stone-900">{organization.name}</h1>
              </div>
            </div>

            <h2 className="max-w-xl text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
              Comment pouvons-nous vous aider ?
            </h2>
            <p className="mt-5 max-w-xl text-base leading-7 text-stone-600">
              Déposez votre réclamation auprès de la bonne entreprise, échangez avec son équipe support et suivez chaque étape jusqu’à la résolution.
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              {clientIsSignedIn ? (
                <Button asChild size="lg" className="h-12 rounded-xl px-5">
                  <Link to="/client/tickets/new"><Ticket className="h-4 w-4" />Déposer une réclamation<ArrowRight className="h-4 w-4" /></Link>
                </Button>
              ) : user ? (
                <Button asChild size="lg" className="h-12 rounded-xl px-5">
                  <Link to={loginUrl}><LockKeyhole className="h-4 w-4" />Se connecter à cet espace<ArrowRight className="h-4 w-4" /></Link>
                </Button>
              ) : (
                <>
                  <Button asChild size="lg" className="h-12 rounded-xl px-5">
                    <Link to={signUpUrl}><MessageSquareText className="h-4 w-4" />Déposer une réclamation<ArrowRight className="h-4 w-4" /></Link>
                  </Button>
                  <Button asChild variant="outline" size="lg" className="h-12 rounded-xl border-stone-300 bg-white px-5">
                    <Link to={loginUrl}><LockKeyhole className="h-4 w-4" />Se connecter</Link>
                  </Button>
                </>
              )}
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-md lg:ml-auto">
            <div className="absolute -inset-5 rounded-[2rem] bg-gradient-to-br from-brand-100/80 via-white to-brand-100/70 blur-xl" />
            <div className="relative rounded-[1.75rem] border border-white bg-white p-6 shadow-[0_30px_80px_-38px_rgba(15,27,56,0.35)] sm:p-8">
              <div className="mb-7 flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-stone-900">Votre demande, en 3 étapes</p>
                  <p className="mt-1 text-xs text-stone-500">Un parcours simple et suivi</p>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
              </div>

              <ol className="space-y-6">
                <li className="flex gap-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-sm font-semibold text-brand-700">01</span>
                  <div><p className="text-sm font-semibold">Créez votre accès client</p><p className="mt-1 text-sm leading-5 text-stone-500">Votre compte sera associé à {organization.name}.</p></div>
                </li>
                <li className="flex gap-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-sm font-semibold text-brand-700">02</span>
                  <div><p className="text-sm font-semibold">Expliquez votre problème</p><p className="mt-1 text-sm leading-5 text-stone-500">Décrivez le problème, puis joignez un fichier dans la conversation si besoin.</p></div>
                </li>
                <li className="flex gap-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-sm font-semibold text-brand-700">03</span>
                  <div><p className="text-sm font-semibold">Suivez la résolution</p><p className="mt-1 text-sm leading-5 text-stone-500">Recevez les réponses et consultez le statut à tout moment.</p></div>
                </li>
              </ol>
            </div>
          </div>
        </section>

      </main>
    );
}
