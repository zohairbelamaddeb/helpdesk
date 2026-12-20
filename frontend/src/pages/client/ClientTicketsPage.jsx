import { Link } from 'react-router-dom';
import { PlusCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { TicketListPage } from '@/components/tickets/TicketListPage';
export default function ClientTicketsPage() {
    return (<TicketListPage title="Mes réclamations" description="Consultez vos réclamations, les réponses de l’équipe et leur état d’avancement" basePath="/client/tickets" showClient={false} actions={<Button asChild>
          <Link to="/client/tickets/new">
            <PlusCircle className="h-4 w-4"/>
            Nouvelle réclamation
          </Link>
        </Button>} emptyTitle="Aucune réclamation" emptyDescription="Vous n'avez pas encore contacté l’équipe support de votre entreprise."/>);
}
