import { Link } from 'react-router-dom';
import { ArrowRight, Building2, Check, CircleHelp, LifeBuoy, LockKeyhole, MessageSquareText, Sparkles, TicketCheck, UserRound } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { roleHomeFor } from '@/components/layout/nav-config';

const steps = [
  { number: '01', title: 'Choisissez votre entreprise', text: 'Ouvrez le portail partagé par votre entreprise pour accéder à son espace support.', icon: Building2, color: 'bg-[#fb725b]' },
  { number: '02', title: 'Décrivez votre demande', text: 'Expliquez le problème et ajoutez les informations utiles à sa résolution.', icon: MessageSquareText, color: 'bg-[#e7472e]' },
  { number: '03', title: 'Suivez la réponse', text: 'Retrouvez les échanges et les mises à jour de votre réclamation au même endroit.', icon: TicketCheck, color: 'bg-[#f45135]' },
];

export default function LandingPage() {
  const { user, isBootstrapping } = useAuth();
  const dashboard = user ? roleHomeFor(user) : '/login';

  return (
    <main className="min-h-screen overflow-hidden bg-[#f8fafc] text-[#252b34]">
      <header className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8 lg:px-12">
        <Link to="/" className="flex items-center gap-2.5" aria-label="HelpDesk, accueil">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f45135] text-white shadow-sm"><LifeBuoy className="h-5 w-5" /></span>
          <span className="text-lg font-bold tracking-tight">Help<span className="text-[#f45135]">Desk</span></span>
        </Link>
        <nav className="flex items-center gap-3" aria-label="Navigation principale">
          <Link to={dashboard} className="hidden rounded-xl px-4 py-2.5 text-sm font-semibold text-[#e7472e] transition hover:bg-white/70 sm:inline-flex">
            {user ? 'Mon espace' : 'Se connecter'}
          </Link>
          <Link to={isBootstrapping ? '/login' : user ? dashboard : '/register'} className="inline-flex items-center gap-2 rounded-xl bg-[#f45135] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#e7472e]">
            {user ? 'Ouvrir mon espace' : 'Créer un espace'} <ArrowRight className="h-4 w-4" />
          </Link>
        </nav>
      </header>

      <section className="relative isolate">
        <div className="pointer-events-none absolute inset-0 -z-10 opacity-60 [background-image:radial-gradient(#9aa5b5_0.8px,transparent_0.8px)] [background-size:22px_22px]" />
        <div className="pointer-events-none absolute -right-40 top-12 -z-10 h-[30rem] w-[30rem] rounded-full bg-[#ffe0d9]/25 blur-3xl" />
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 pb-20 pt-12 sm:px-8 md:pt-20 lg:grid-cols-[1fr_0.9fr] lg:gap-16 lg:px-12 lg:pb-28 lg:pt-24">
          <div className="max-w-2xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#edf0f2] bg-[#ffffff]/90 px-3.5 py-2 text-xs font-semibold text-[#e7472e] shadow-sm">
              <Sparkles className="h-3.5 w-3.5 text-[#e7472e]" /> Pour les entreprises et leurs clients
            </div>
            <h1 className="text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              Chaque demande trouve <span className="relative inline-block">sa réponse.<span className="absolute -bottom-1 left-0 -z-10 h-3 w-full rounded-full bg-[#fb725b]/65" /></span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-[#65758e] sm:text-lg sm:leading-8">
              Les entreprises organisent leur support. Leurs clients déposent une réclamation et suivent sa résolution dans l’espace de leur entreprise.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to={isBootstrapping ? '/login' : user ? dashboard : '/register'} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#f45135] px-5 py-3.5 text-sm font-semibold text-white shadow-[0_10px_22px_-14px_rgba(34,53,86,.8)] transition hover:-translate-y-0.5 hover:bg-[#e7472e]">
                {user ? 'Accéder à mon espace' : 'Créer un espace entreprise'} <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to={user ? dashboard : '/login'} className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#edf0f2] bg-[#ffffff]/85 px-5 py-3.5 text-sm font-semibold text-[#e7472e] transition hover:bg-white">
                {user ? 'Mon espace' : 'Accès client'} <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            {!user && <p className="mt-4 text-sm text-[#738096]">Première visite ?{' '}<Link to="/register-client" className="font-semibold text-[#e7472e] hover:underline">Créer un compte client avec le code de votre entreprise</Link></p>}
            <p className="mt-4 flex items-start gap-2 text-xs leading-5 text-[#738096]"><LockKeyhole className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#f45135]" /> Chaque entreprise dispose de son espace séparé. Le code de votre entreprise vous donne accès uniquement à son portail.</p>
          </div>

          <div className="relative mx-auto w-full max-w-[520px] lg:mr-0">
            <div className="absolute -left-5 -top-5 h-20 w-20 rounded-2xl border border-[#edf0f2] bg-[#fb725b] shadow-sm sm:-left-8 sm:-top-7" />
            <div className="absolute -bottom-5 -right-4 h-24 w-24 rounded-full bg-[#e7472e] sm:-bottom-8 sm:-right-7" />
            <div className="relative rounded-[1.65rem] border border-[#edf0f2] bg-[#ffffff] p-4 shadow-[0_28px_70px_-42px_rgba(34,53,86,.48)] sm:p-6">
              <div className="flex items-center justify-between border-b border-[#edf0f2] pb-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f45135] text-white"><CircleHelp className="h-5 w-5" /></span>
                  <div><p className="text-sm font-bold">Espace réclamations</p><p className="mt-0.5 text-xs text-[#8792a3]">Portail de votre entreprise</p></div>
                </div>
                <span className="rounded-full bg-[#fff1ed] px-2.5 py-1 text-[10px] font-semibold text-[#f45135]">En ligne</span>
              </div>
              <div className="mt-5 rounded-2xl border border-[#edf0f2] bg-white p-4 sm:p-5">
                <div className="flex items-start justify-between gap-3">
                  <div><p className="text-xs font-semibold uppercase tracking-[.12em] text-[#8792a3]">Réclamation</p><h2 className="mt-1.5 text-base font-bold">Besoin d’assistance ?</h2></div>
                  <span className="rounded-lg bg-[#fff1ed] px-2.5 py-1 text-[11px] font-bold text-[#e7472e]">#HD-2048</span>
                </div>
                <div className="mt-5 space-y-3">
                  <div className="h-2.5 w-full rounded-full bg-[#fff1ed]" />
                  <div className="h-2.5 w-4/5 rounded-full bg-[#fff1ed]" />
                  <div className="h-2.5 w-2/3 rounded-full bg-[#fff1ed]" />
                </div>
                <div className="mt-5 flex items-center gap-2 rounded-xl bg-[#f8fafc] p-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#f45135]/10 text-[#f45135]"><MessageSquareText className="h-4 w-4" /></span>
                  <div className="flex-1"><div className="h-2 w-24 rounded-full bg-[#edf0f2]" /><div className="mt-2 h-2 w-36 max-w-full rounded-full bg-[#fff1ed]" /></div>
                  <Check className="h-4 w-4 text-[#e7472e]" />
                </div>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2.5">
                {[['Reçue', '#252b34'], ['En cours', '#fb725b'], ['Résolue', '#f45135']].map(([label, color]) => <div key={label} className="rounded-xl border border-[#edf0f2] bg-white px-3 py-3"><span className="mb-2 block h-2 w-2 rounded-full" style={{ backgroundColor: color }} /><span className="text-[11px] font-semibold text-[#65758e]">{label}</span></div>)}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="comment-ca-marche" className="border-t border-[#edf0f2] bg-[#ffffff] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="mx-auto max-w-xl text-center">
            <p className="text-xs font-bold uppercase tracking-[.18em] text-[#f45135]">Simple à utiliser</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Du premier message au suivi</h2>
            <p className="mt-3 text-sm leading-6 text-[#738096]">Un parcours clair pour le client, et une file de traitement organisée pour l’équipe support.</p>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {steps.map(({ number, title, text, icon: Icon, color }) => <article key={number} className="rounded-2xl border border-[#edf0f2] bg-white p-5 shadow-[0_12px_28px_-26px_rgba(34,53,86,.45)] sm:p-6">
              <div className="flex items-center justify-between"><span className="text-xs font-bold tracking-[.16em] text-[#8792a3]">{number}</span><span className={`flex h-10 w-10 items-center justify-center rounded-xl ${color} text-[#252b34]`}><Icon className="h-5 w-5" /></span></div>
              <h3 className="mt-5 text-lg font-bold">{title}</h3><p className="mt-2 text-sm leading-6 text-[#738096]">{text}</p>
            </article>)}
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            <article className="rounded-2xl bg-[#f45135] p-6 text-white sm:p-7">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15"><Building2 className="h-5 w-5" /></span>
              <h3 className="mt-4 text-lg font-bold">Vous représentez une entreprise ?</h3>
              <p className="mt-1 text-sm leading-6 text-white/80">Créez votre espace et partagez votre portail avec vos clients.</p>
              <Link to={isBootstrapping ? '/login' : user ? dashboard : '/register'} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-bold text-[#e7472e] transition hover:bg-[#fff1ed]">{user ? 'Mon espace' : 'Créer mon espace'} <ArrowRight className="h-4 w-4" /></Link>
            </article>
            <article className="rounded-2xl border border-[#edf0f2] bg-white p-6 shadow-sm sm:p-7">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#fff1ed] text-[#f45135]"><UserRound className="h-5 w-5" /></span>
              <h3 className="mt-4 text-lg font-bold">Vous êtes client ?</h3>
              <p className="mt-1 text-sm leading-6 text-[#738096]">Connectez-vous à l’espace de votre entreprise ou créez un compte avec son code.</p>
              <div className="mt-5 flex flex-wrap gap-2">
                <Link to={user ? dashboard : '/login'} className="inline-flex items-center gap-2 rounded-xl border border-[#edf0f2] px-4 py-3 text-sm font-semibold text-[#e7472e] transition hover:bg-[#fff7f4]">Se connecter <ArrowRight className="h-4 w-4" /></Link>
                {!user && <Link to="/register-client" className="inline-flex items-center gap-2 rounded-xl px-3 py-3 text-sm font-semibold text-[#738096] transition hover:text-[#e7472e]">Créer un compte</Link>}
              </div>
            </article>
          </div>
        </div>
      </section>
      <footer className="bg-[#ffffff] px-5 pb-7 text-center text-xs text-[#8792a3] sm:px-8">© HelpDesk · Gestion des réclamations</footer>
    </main>
  );
}
