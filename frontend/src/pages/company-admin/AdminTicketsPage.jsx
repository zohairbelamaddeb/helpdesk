import { TicketListPage } from '@/components/tickets/TicketListPage';
export default function AdminTicketsPage() {
    return (<TicketListPage title="Réclamations" description="Suivez les réclamations reçues par votre organisation, leur attribution et leur résolution" basePath="/admin/tickets" showDepartmentFilter/>);
}
