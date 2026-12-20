import { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { AlertTriangle, Mail, Phone, Trash2, UserRoundCheck } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { ErrorState } from '@/components/shared/ErrorState';
import { LoadingPage } from '@/components/shared/LoadingBlock';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { PriorityBadge } from '@/components/shared/PriorityBadge';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { TicketConversation } from '@/components/tickets/TicketConversation';
import { TicketHistoryTimeline } from '@/components/tickets/TicketHistoryTimeline';
import { TicketAIPanel } from '@/components/tickets/TicketAIPanel';
import { AssignTicketDialog } from '@/components/tickets/AssignTicketDialog';
import { FeedbackForm } from '@/components/tickets/FeedbackForm';
import { useClaimTicket, useDeleteTicket, useTicket, useUpdateTicket } from '@/hooks/useTickets';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { useBreadcrumbLabel } from '@/context/BreadcrumbContext';
import { formatDate, initials } from '@/utils/formatters';
import { PRIORITY_LABELS, STATUS_LABELS } from '@/utils/labels';
import { TICKET_PRIORITIES, TICKET_STATUSES } from '@/constants/tickets'
import { roleHomeFor } from '@/components/layout/nav-config';
export default function TicketDetailPage() {
    const { id } = useParams();
    const ticketId = Number(id);
    const navigate = useNavigate();
    const location = useLocation();
    const { user } = useAuth();
    const { toast } = useToast();
    const { data: ticket, isLoading, isError, refetch } = useTicket(ticketId);
    const updateTicket = useUpdateTicket(ticketId);
    const deleteTicket = useDeleteTicket();
    const claimTicket = useClaimTicket(ticketId);
    // A draft handed off from the standalone AI Assistant page (see
    // AIAssistantPage) arrives via router state; seed the composer with it
    // once, then clear the navigation state so a refresh doesn't re-seed it.
    const incomingDraft = location.state?.draftReply;
    const [replyDraft, setReplyDraft] = useState(() => incomingDraft ? { text: incomingDraft, nonce: Date.now() } : null);
    useBreadcrumbLabel(ticket?.reference);
    if (isLoading)
        return <LoadingPage />;
    if (isError || !ticket || !user)
        return <ErrorState onRetry={() => refetch()}/>;
    const isAdmin = user.role === 'company_admin';
    const isAgent = user.role === 'support_agent';
    const isClient = user.role === 'client';
    const isAssignedToMe = ticket.assigned_agent?.id === user.id;
    const isUnassigned = !ticket.assigned_agent;
    // Mirrors the backend's TicketPolicy exactly -- see API_DOCUMENTATION.md §3.
    const canEditFields = isAdmin || (isAgent && isAssignedToMe);
    const canReply = isAdmin || (isAgent && isAssignedToMe) || (isClient && ticket.client?.id === user.id);
    const canAddInternalNote = isAdmin || (isAgent && (isAssignedToMe || isUnassigned));
    const canUseAI = isAdmin || (isAgent && (isAssignedToMe || isUnassigned));
    const canAssign = isAdmin;
    const canDelete = isAdmin;
    const handleStatusChange = async (status) => {
        try {
            await updateTicket.mutateAsync({ status });
            toast({ title: 'Statut mis à jour', variant: 'success' });
        }
        catch (err) {
            toast({ title: 'Échec de la mise à jour', description: err.message, variant: 'error' });
        }
    };
    const handlePriorityChange = async (priority) => {
        try {
            await updateTicket.mutateAsync({ priority });
            toast({ title: 'Priorité mise à jour', variant: 'success' });
        }
        catch (err) {
            toast({ title: 'Échec de la mise à jour', description: err.message, variant: 'error' });
        }
    };
    const handleDelete = async () => {
        await deleteTicket.mutateAsync(ticket.id);
        toast({ title: 'Réclamation archivée', variant: 'success' });
        navigate(`${roleHomeFor(user)}/tickets`);
    };
    const handleClaim = async () => {
        try {
            await claimTicket.mutateAsync();
            toast({ title: 'Réclamation prise en charge', description: 'Vous pouvez maintenant répondre au client.', variant: 'success' });
        }
        catch (err) {
            toast({ title: 'Impossible de prendre cette réclamation', description: err.message, variant: 'error' });
            refetch();
        }
    };
    return (<div className="space-y-6">
      <PageHeader title={ticket.title} description={`Réf. ${ticket.reference} · Créé le ${formatDate(ticket.created_at)}`} actions={<>
        {isAgent && isUnassigned && <Button size="sm" onClick={handleClaim} loading={claimTicket.isPending}>
          <UserRoundCheck className="h-4 w-4" />
          Prendre en charge
        </Button>}
        {canDelete && <ConfirmDialog trigger={<Button variant="outline" size="sm">
                  <Trash2 className="h-4 w-4"/>
                  Archiver
                </Button>} title="Archiver cette réclamation ?" description="La réclamation sera archivée et n'apparaîtra plus dans les listes actives. Cette action peut être annulée par un administrateur base de données uniquement." onConfirm={handleDelete}/>}
      </>}/>

      {ticket.is_overdue && (<Alert variant="destructive">
          <AlertTriangle className="h-4 w-4"/>
          <AlertDescription>Cette réclamation a dépassé son échéance SLA de résolution.</AlertDescription>
        </Alert>)}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <div className="flex items-center gap-2">
                <StatusBadge status={ticket.status}/>
                <PriorityBadge priority={ticket.priority}/>
              </div>
              {canEditFields && (<div className="flex gap-2">
                  <Select value={ticket.status} onValueChange={(v) => handleStatusChange(v)}>
                    <SelectTrigger className="h-8 w-44 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TICKET_STATUSES.map((s) => (<SelectItem key={s} value={s}>
                          {STATUS_LABELS[s]}
                        </SelectItem>))}
                    </SelectContent>
                  </Select>
                  <Select value={ticket.priority} onValueChange={(v) => handlePriorityChange(v)}>
                    <SelectTrigger className="h-8 w-36 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TICKET_PRIORITIES.map((p) => (<SelectItem key={p} value={p}>
                          {PRIORITY_LABELS[p]}
                        </SelectItem>))}
                    </SelectContent>
                  </Select>
                </div>)}
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-wrap text-sm text-foreground">{ticket.description}</p>
            </CardContent>
          </Card>

          <Tabs defaultValue="conversation">
            <TabsList>
              <TabsTrigger value="conversation">Conversation</TabsTrigger>
              <TabsTrigger value="history">Historique</TabsTrigger>
              {isClient && ticket.status === 'resolved' && <TabsTrigger value="feedback">Évaluation</TabsTrigger>}
            </TabsList>
            <TabsContent value="conversation">
              <TicketConversation ticketId={ticket.id} canReply={canReply} canAddInternalNote={canAddInternalNote} externalDraft={replyDraft}/>
            </TabsContent>
            <TabsContent value="history">
              <TicketHistoryTimeline ticketId={ticket.id}/>
            </TabsContent>
            {isClient && ticket.status === 'resolved' && (<TabsContent value="feedback">
                <FeedbackForm ticketId={ticket.id}/>
              </TabsContent>)}
          </Tabs>
        </div>

        <div className="space-y-6">
          {!isClient && (<Card>
              <CardHeader>
                <CardTitle className="text-sm">Client</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarFallback>{initials(ticket.client?.name ?? '?')}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-medium">{ticket.client?.name}</p>
                    <p className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Mail className="h-3 w-3"/>
                      {ticket.client?.email}
                    </p>
                  </div>
                </div>
                {ticket.client?.phone && (<p className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Phone className="h-3 w-3"/>
                    {ticket.client.phone}
                  </p>)}
              </CardContent>
            </Card>)}

          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Détails</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Département</span>
                <span>{ticket.department?.name ?? '—'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Agent assigné</span>
                <span>{ticket.assigned_agent?.name ?? 'Non assigné'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Classifié par IA</span>
                <Badge variant={ticket.ai_classified ? 'info' : 'neutral'}>
                  {ticket.ai_classified ? 'Oui' : 'Non'}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Échéance réponse</span>
                <span>{formatDate(ticket.response_due_at)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Échéance résolution</span>
                <span>{formatDate(ticket.resolution_due_at)}</span>
              </div>
              {canAssign && <AssignTicketDialog ticket={ticket}/>}
            </CardContent>
          </Card>

          {canUseAI && (<TicketAIPanel ticketId={ticket.id} onUseSuggestedReply={(text) => setReplyDraft({ text, nonce: Date.now() })}/>)}
        </div>
      </div>
    </div>);
}
