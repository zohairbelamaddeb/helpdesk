import { NavLink } from 'react-router-dom';
import { LifeBuoy, PanelLeftClose, PanelLeftOpen, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { NAV_BY_ROLE } from './nav-config';
import { ROLE_LABELS } from '@/utils/labels';
export function Sidebar({ role, isActingAdmin, collapsed, onToggleCollapsed, mobileOpen, onCloseMobile }) {
    const agentTools = NAV_BY_ROLE.support_agent.filter((item) => ['/agent/tickets', '/agent/ai'].includes(item.to));
    const items = isActingAdmin ? [...NAV_BY_ROLE.company_admin, ...agentTools] : NAV_BY_ROLE[role];
    return (<>
      {/* Mobile overlay */}
      {mobileOpen && (<div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={onCloseMobile} aria-hidden="true"/>)}

      <aside className={cn('fixed inset-y-0 left-0 z-50 flex flex-col border-r border-[#edf0f2] bg-[#f8fafb] text-sidebar-fg transition-all duration-200 lg:static lg:z-auto', collapsed ? 'lg:w-[76px]' : 'lg:w-[260px]', mobileOpen ? 'w-[260px] translate-x-0' : 'w-[260px] -translate-x-full lg:translate-x-0')}>
        <div className="flex h-[72px] items-center justify-between gap-2 border-b border-[#edf0f2] px-5">
          <div className="flex items-center gap-2 overflow-hidden">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-400 to-brand-600 text-white shadow-lg shadow-brand-600/20">
              <LifeBuoy className="h-[18px] w-[18px]"/>
            </div>
            {!collapsed && <div className="min-w-0"><span className="block truncate font-semibold tracking-tight text-[#202631]">HelpDesk</span><span className="block text-[9px] font-semibold uppercase tracking-[0.2em] text-[#9099a6]">Service workspace</span></div>}
          </div>
          <button onClick={onCloseMobile} className="rounded-md p-1 text-sidebar-muted hover:bg-black/5 lg:hidden" aria-label="Fermer le menu">
            <X className="h-5 w-5"/>
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto scrollbar-thin px-3 py-6">
          {!collapsed && <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-sidebar-muted/70">Menu principal</p>}
          {items.map((item) => (<NavLink key={item.to} to={item.to} end={item.end} onClick={onCloseMobile} className={({ isActive }) => cn('group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-all', isActive
                ? 'bg-brand-500 text-white shadow-[0_8px_18px_-12px_rgba(244,81,53,.8)]'
                : 'text-sidebar-fg/75 hover:bg-white hover:text-brand-700 hover:shadow-sm', collapsed && 'lg:justify-center lg:px-2')} title={collapsed ? item.label : undefined}>
              <item.icon className="h-[18px] w-[18px] shrink-0 opacity-80 group-hover:opacity-100"/>
              <span className={cn(collapsed && 'lg:hidden')}>{item.label}</span>
            </NavLink>))}
        </nav>

        <div className="border-t border-[#edf0f2] p-3">
          {!collapsed && <div className="mb-3 rounded-xl border border-[#e8ebef] bg-white px-3 py-2.5"><p className="text-[10px] uppercase tracking-[0.14em] text-sidebar-muted/70">Connecté en tant que</p><p className="mt-1 truncate text-xs font-medium text-sidebar-fg/90">{isActingAdmin ? 'Agent support · Admin temporaire' : ROLE_LABELS[role]}</p></div>}
          <button onClick={onToggleCollapsed} className="hidden w-full items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-sidebar-fg/60 transition hover:bg-white hover:text-brand-700 lg:flex">
            {collapsed ? <PanelLeftOpen className="h-4.5 w-4.5"/> : <PanelLeftClose className="h-4.5 w-4.5"/>}
            {!collapsed && <span>Réduire</span>}
          </button>
        </div>
      </aside>
    </>);
}
