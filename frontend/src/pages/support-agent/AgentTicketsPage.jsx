import { TicketListPage } from '@/components/tickets/TicketListPage';
export default function AgentTicketsPage() {
    return (<TicketListPage title="Réclamations" description="Vos réclamations attribuées et celles que votre équipe peut prendre en charge" basePath="/agent/tickets" showDepartmentFilter emptyTitle="Aucune réclamation" emptyDescription="Aucune réclamation ne vous est attribuée ou accessible pour le moment."/>);
}
