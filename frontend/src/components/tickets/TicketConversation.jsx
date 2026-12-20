import { useEffect, useRef, useState } from 'react';
import { Lock, Paperclip, Send, X } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { LoadingBlock } from '@/components/shared/LoadingBlock';
import { EmptyState } from '@/components/shared/EmptyState';
import { useSendMessage, useTicketMessages } from '@/hooks/useTickets';
import { ticketsApi } from '@/api/tickets.api';
import { useToast } from '@/context/ToastContext';
import { useAuth } from '@/context/AuthContext';
import { formatDate, formatFileSize, initials } from '@/utils/formatters';
import { cn } from '@/lib/utils';
import { MessageSquare } from 'lucide-react';
export function TicketConversation({ ticketId, canReply, canAddInternalNote, externalDraft }) {
    const { user } = useAuth();
    const { toast } = useToast();
    const { data: messages, isLoading, isError } = useTicketMessages(ticketId);
    const sendMessage = useSendMessage(ticketId);
    const [body, setBody] = useState('');
    // Agents can reach unassigned tickets in their department, where they
    // may add an internal note but cannot send a public reply yet.
    const [isInternalNote, setIsInternalNote] = useState(canAddInternalNote && !canReply);
    const [files, setFiles] = useState([]);
    const fileInputRef = useRef(null);
    const handleFilesSelected = (event) => {
        const selected = Array.from(event.target.files ?? []);
        const tooLarge = selected.filter((file) => file.size > 10 * 1024 * 1024);
        const accepted = selected.filter((file) => file.size <= 10 * 1024 * 1024);
        if (tooLarge.length) {
            toast({ title: 'Fichier trop volumineux', description: 'La taille maximale est de 10 Mo par fichier.', variant: 'error' });
        }
        if (accepted.length) {
            setFiles((previous) => [...previous, ...accepted]);
        }
        event.target.value = '';
    };
    useEffect(() => {
        if (externalDraft) {
            setBody(externalDraft.text);
            setIsInternalNote(false);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [externalDraft?.nonce]);
    const handleSend = async () => {
        if (!body.trim())
            return;
        if (!canReply && !(isInternalNote && canAddInternalNote))
            return;
        try {
            await sendMessage.mutateAsync({ body, is_internal_note: isInternalNote, attachments: files });
            setBody('');
            setFiles([]);
            setIsInternalNote(false);
            toast({ title: isInternalNote ? 'Note interne ajoutée' : 'Message envoyé', variant: 'success' });
        }
        catch (err) {
            const apiError = err;
            toast({ title: "Échec de l'envoi", description: apiError.message, variant: 'error' });
        }
    };
    const handleDownload = async (attachmentId, filename) => {
        try {
            await ticketsApi.downloadAttachment(attachmentId, filename);
        }
        catch {
            toast({ title: 'Téléchargement impossible', variant: 'error' });
        }
    };
    if (isLoading)
        return <LoadingBlock rows={3}/>;
    if (isError)
        return <EmptyState icon={MessageSquare} title="Impossible de charger la conversation"/>;
    const list = messages ?? [];
    return (<div className="flex flex-col gap-4">
      <div className="space-y-4">
        {list.length === 0 && (<EmptyState icon={MessageSquare} title="Aucun message" description="La conversation apparaîtra ici."/>)}
        {list.map((message) => {
            const isOwn = message.author?.id === user?.id;
            return (<div key={message.id} className={cn('flex gap-3', isOwn && 'flex-row-reverse')}>
              <Avatar className="mt-0.5 h-8 w-8">
                <AvatarFallback>{initials(message.author?.name ?? '?')}</AvatarFallback>
              </Avatar>
              <div className={cn('flex max-w-[85%] flex-col gap-1', isOwn && 'items-end')}>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span className="font-medium text-foreground">{message.author?.name ?? 'Utilisateur'}</span>
                  <span>{formatDate(message.created_at)}</span>
                  {message.is_internal_note && (<span className="flex items-center gap-1 rounded-full bg-warning-50 px-2 py-0.5 text-warning-600">
                      <Lock className="h-3 w-3"/>
                      Note interne
                    </span>)}
                  {message.is_ai_generated && (<span className="rounded-full bg-brand-50 px-2 py-0.5 text-brand-700">Suggestion IA</span>)}
                </div>
                <div className={cn('whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm', message.is_internal_note
                    ? 'border border-warning-200 bg-warning-50 text-warning-900'
                    : isOwn
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-foreground')}>
                  {message.body}
                </div>
                {message.attachments && message.attachments.length > 0 && (<div className="flex flex-wrap gap-1.5">
                    {message.attachments.map((a) => (<button key={a.id} onClick={() => handleDownload(a.id, a.original_name)} className="flex items-center gap-1.5 rounded-md border border-border bg-card px-2 py-1 text-xs hover:bg-accent">
                        <Paperclip className="h-3 w-3"/>
                        <span className="max-w-[160px] truncate">{a.original_name}</span>
                        <span className="text-muted-foreground">({formatFileSize(a.size_bytes)})</span>
                      </button>))}
                  </div>)}
              </div>
            </div>);
        })}
      </div>

      {(canReply || canAddInternalNote) && (<div className="space-y-2 rounded-xl border border-border bg-card p-3">
          {canAddInternalNote && (<div className="flex items-center gap-2">
              <Switch id="internal-note" checked={isInternalNote} onCheckedChange={setIsInternalNote}/>
              <Label htmlFor="internal-note" className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <Lock className="h-3.5 w-3.5"/>
                Note interne (jamais visible par le client)
              </Label>
            </div>)}

          <Textarea value={body} onChange={(e) => setBody(e.target.value)} placeholder={isInternalNote ? 'Écrire une note interne...' : 'Écrire une réponse...'} rows={3}/>

          {files.length > 0 && (<div className="flex flex-wrap gap-1.5">
              {files.map((file, i) => (<span key={i} className="flex items-center gap-1.5 rounded-md border border-border bg-muted px-2 py-1 text-xs">
                  {file.name}
                  <button onClick={() => setFiles((prev) => prev.filter((_, idx) => idx !== i))}>
                    <X className="h-3 w-3"/>
                  </button>
                </span>))}
            </div>)}

          <div className="flex items-center justify-between">
            <Button variant="ghost" size="sm" onClick={() => fileInputRef.current?.click()}>
              <Paperclip className="h-4 w-4"/>
              Joindre un fichier
            </Button>
            <input ref={fileInputRef} type="file" multiple className="hidden" onChange={handleFilesSelected}/>
            <Button onClick={handleSend} loading={sendMessage.isPending} disabled={!body.trim() || (!canReply && !isInternalNote)}>
              <Send className="h-4 w-4"/>
              {isInternalNote ? 'Ajouter la note' : 'Envoyer'}
            </Button>
          </div>
        </div>)}
    </div>);
}
