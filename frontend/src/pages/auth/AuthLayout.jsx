import { Link } from 'react-router-dom';
import { ArrowUpRight, LifeBuoy, ShieldCheck, Sparkles } from 'lucide-react';

export function AuthLayout({ title, description, children, footer }) {
    return (
      <main className="min-h-screen bg-[linear-gradient(135deg,#f2a395_0%,#ffd4c9_48%,#f47b68_100%)] p-0 sm:p-4 lg:p-6">
        <div className="mx-auto min-h-[calc(100vh-3rem)] max-w-[1440px] overflow-hidden rounded-none border border-white/65 bg-white shadow-[0_24px_80px_-32px_rgba(98,46,38,.32)] sm:rounded-[22px] lg:grid lg:grid-cols-[minmax(360px,0.9fr)_1.1fr]">
        <aside className="relative hidden min-h-[calc(100vh-3rem)] overflow-hidden border-r border-[#edf0f2] bg-[#f8fafb] px-12 py-10 text-[#202631] lg:flex lg:flex-col lg:justify-between xl:px-16">
          <div className="absolute -left-40 top-1/4 h-[28rem] w-[28rem] rounded-full bg-brand-100/70 blur-3xl" />
          <div className="absolute -bottom-36 -right-24 h-[30rem] w-[30rem] rounded-full bg-brand-50 blur-3xl" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(244,81,53,0.09)_1px,transparent_0)] [background-size:26px_26px]" />

          <Link to="/login" className="relative flex w-fit items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-500 text-white shadow-sm">
              <LifeBuoy className="h-5 w-5" />
            </span>
            <span className="text-xl font-semibold tracking-tight">HelpDesk</span>
          </Link>

          <div className="relative max-w-xl pb-8">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-brand-100 bg-white px-3 py-1.5 text-xs font-medium text-brand-700 shadow-sm">
              <Sparkles className="h-3.5 w-3.5" />
              Support client, simplement
            </div>
            <h2 className="max-w-lg text-4xl font-semibold leading-tight tracking-tight xl:text-5xl">
              Chaque demande trouve la bonne équipe.
            </h2>
            <p className="mt-5 max-w-md text-base leading-7 text-stone-600">
              Envoyez une réclamation, suivez son avancement et échangez avec le support depuis un seul espace.
            </p>

            <div className="mt-10 flex items-center gap-3 rounded-2xl border border-[#edf0f2] bg-white p-4 shadow-sm">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-medium">Votre espace, vos demandes</p>
                <p className="mt-0.5 text-xs text-stone-500">Un suivi clair, du premier message à la résolution.</p>
              </div>
              <ArrowUpRight className="ml-auto h-4 w-4 text-brand-400" />
            </div>
          </div>

          <p className="relative text-xs text-stone-400">© HelpDesk</p>
        </aside>

        <section className="relative flex min-h-screen items-center justify-center overflow-hidden bg-white px-5 py-8 sm:px-8 lg:min-h-[calc(100vh-3rem)] lg:px-12">
          <div className="pointer-events-none absolute -right-24 -top-28 h-80 w-80 rounded-full bg-brand-100/70 blur-3xl lg:hidden" />
          <div className="relative w-full max-w-[440px]">
            <Link to="/login" className="mb-8 flex items-center justify-center gap-2.5 text-brand-900 lg:hidden">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500 text-white shadow-sm">
                <LifeBuoy className="h-5 w-5" />
              </span>
              <span className="text-lg font-semibold tracking-tight">HelpDesk</span>
            </Link>

            <div className="mb-8 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">Espace sécurisé</p>
              <h1 className="text-3xl font-semibold tracking-tight text-stone-900">{title}</h1>
              {description && <p className="text-sm leading-6 text-stone-500">{description}</p>}
            </div>
            {children}

            {footer && <div className="mt-6 text-center text-sm text-stone-500">{footer}</div>}
          </div>
        </section>
        </div>
      </main>
    );
}
