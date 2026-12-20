import { LayoutDashboard, Ticket, Users, Building2, Layers, Timer, BarChart3, BookOpen, Star, Settings, Sparkles, CreditCard, PlusCircle, } from 'lucide-react';
export const NAV_BY_ROLE = {
    super_admin: [
        { label: 'Tableau de bord', to: '/super-admin', icon: LayoutDashboard, end: true },
        { label: 'Organisations', to: '/super-admin/organizations', icon: Building2 },
        { label: 'Utilisateurs', to: '/super-admin/users', icon: Users },
        { label: "Plans d'abonnement", to: '/super-admin/plans', icon: CreditCard },
    ],
    company_admin: [
        { label: 'Tableau de bord', to: '/admin', icon: LayoutDashboard, end: true },
        { label: 'Réclamations', to: '/admin/tickets', icon: Ticket },
        { label: 'Agents & Utilisateurs', to: '/admin/users', icon: Users },
        { label: 'Départements', to: '/admin/departments', icon: Layers },
        { label: 'SLA', to: '/admin/sla', icon: Timer },
        { label: 'Analytique', to: '/admin/analytics', icon: BarChart3 },
        { label: 'Base de connaissances', to: '/admin/knowledge-base', icon: BookOpen },
        { label: 'Satisfaction client', to: '/admin/feedback', icon: Star },
        { label: 'Paramètres', to: '/admin/settings', icon: Settings },
    ],
    support_agent: [
        { label: 'Tableau de bord', to: '/agent', icon: LayoutDashboard, end: true },
        { label: 'Réclamations', to: '/agent/tickets', icon: Ticket },
        { label: 'Assistant IA', to: '/agent/ai', icon: Sparkles },
        { label: 'Base de connaissances', to: '/agent/knowledge-base', icon: BookOpen },
    ],
    client: [
        { label: 'Tableau de bord', to: '/client', icon: LayoutDashboard, end: true },
        { label: 'Nouvelle réclamation', to: '/client/tickets/new', icon: PlusCircle },
        { label: 'Mes réclamations', to: '/client/tickets', icon: Ticket },
        { label: 'Base de connaissances', to: '/client/knowledge-base', icon: BookOpen },
    ],
};
export const ROLE_HOME = {
    super_admin: '/super-admin',
    company_admin: '/admin',
    support_agent: '/agent',
    client: '/client',
};
export function roleHomeFor(user) {
    return user?.is_acting_admin ? ROLE_HOME.company_admin : ROLE_HOME[user?.role] ?? '/login';
}
