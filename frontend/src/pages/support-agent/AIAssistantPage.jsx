import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sparkles, ExternalLink } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState } from '@/components/shared/EmptyState';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { TicketAIPanel } from '@/components/tickets/TicketAIPanel';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { useAuth } from '@/context/AuthContext';
import { useTicketsList } from '@/hooks/useTickets';
export default function AIAssistantPage() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const { data: tickets, isLoading } = useTicketsList({ assigned_agent_id: user?.id, per_page: 50, sort: '-updated_at' });
    const [selectedId, setSelectedId] = useState('');
    const selectedTicket = tickets?.data.find((t) => t.id === Number(selectedId));
    return (<div className="space-y-6">
      <PageHeader title="Assistant IA" description="Sélectionnez une réclamation pour accéder aux outils IA : classification, priorité, sentiment, réponses suggérées, résumés et réclamations similaires."/>

      <Card>
        <CardContent className="flex flex-col gap-3 pt-5 sm:flex-row sm:items-center">
          <Sparkles className="h-5 w-5 shrink-0 text-brand-500"/>
          <Select value={selectedId} onValueChange={setSelectedId} disabled={isLoading}>
            <SelectTrigger className="sm:w-96">
              <SelectValue placeholder="Choisir une réclamation attribuée..."/>
            </SelectTrigger>
            <SelectContent>
              {tickets?.data.map((ticket) => (<SelectItem key={ticket.id} value={String(ticket.id)}>
                  {ticket.reference} — {ticket.title}
                </SelectItem>))}
            </SelectContent>
          </Select>
          {selectedTicket && (<Button asChild variant="outline" size="sm">
              <Link to={`/agent/tickets/${selectedTicket.id}`}>
                <ExternalLink className="h-4 w-4"/>
                Ouvrir la réclamation
              </Link>
            </Button>)}
        </CardContent>
      </Card>

      {!selectedTicket && (<EmptyState icon={Sparkles} title="Aucune réclamation sélectionnée" description="Choisissez une réclamation ci-dessus pour utiliser l'assistant IA."/>)}

      {selectedTicket && (<div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-1">
            <CardContent className="space-y-2 pt-5 text-sm">
              <p className="font-medium text-foreground">{selectedTicket.title}</p>
              <p className="text-xs text-muted-foreground">{selectedTicket.description}</p>
              <StatusBadge status={selectedTicket.status}/>
            </CardContent>
          </Card>
          <div className="lg:col-span-2">
            <TicketAIPanel ticketId={selectedTicket.id} onUseSuggestedReply={(text) => navigate(`/agent/tickets/${selectedTicket.id}`, { state: { draftReply: text } })}/>
          </div>
        </div>)}
    </div>);
}
