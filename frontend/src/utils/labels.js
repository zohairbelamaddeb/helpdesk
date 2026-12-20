export const STATUS_LABELS = {
    new: 'Nouveau',
    open: 'Ouvert',
    in_progress: 'En cours',
    waiting_for_customer: 'En attente client',
    resolved: 'Résolu',
    closed: 'Fermé',
    escalated: 'Escaladé',
};
export const PRIORITY_LABELS = {
    low: 'Basse',
    medium: 'Moyenne',
    high: 'Haute',
    urgent: 'Urgente',
};
export const CATEGORY_LABELS = {
    technical_support: 'Support technique',
    billing: 'Facturation',
    account_issues: 'Problème de compte',
    service_problems: 'Problème de service',
    general_inquiry: 'Demande générale',
    other: 'Autre',
};
export const ROLE_LABELS = {
    super_admin: 'Super administrateur',
    company_admin: 'Administrateur',
    support_agent: 'Agent support',
    client: 'Client',
};
export const ORGANIZATION_STATUS_LABELS = {
    active: 'Active',
    suspended: 'Suspendue',
    pending: 'En attente',
};
export const NOTIFICATION_LABELS = {
    ticket_assigned: 'Réclamation attribuée',
    new_message: 'Nouveau message',
    status_changed: 'Statut modifié',
    sla_warning: 'Échéance SLA proche',
    sla_overdue: 'SLA dépassé',
};
export function notificationMessage(type, data) {
    const reference = data.ticket_reference ?? '';
    switch (type) {
        case 'ticket_assigned':
            return `La réclamation ${reference} vous a été attribuée.`;
        case 'new_message':
            return `Nouveau message sur la réclamation ${reference}.`;
        case 'status_changed':
            return `La réclamation ${reference} est passée de "${STATUS_LABELS[data.old_status] ?? data.old_status}" à "${STATUS_LABELS[data.new_status] ?? data.new_status}".`;
        case 'sla_warning':
            return `La réclamation ${reference} approche de son échéance SLA.`;
        case 'sla_overdue':
            return `La réclamation ${reference} a dépassé son échéance SLA.`;
        default:
            return 'Nouvelle notification.';
    }
}
