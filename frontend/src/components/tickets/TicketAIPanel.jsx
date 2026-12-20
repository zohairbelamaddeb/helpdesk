import { useState } from 'react';
import { Sparkles, Tag, Gauge, Smile, MessageSquareText, FileText, History, CheckCircle2, AlertTriangle, } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { useClassifyTicket, useCorrectClassification, useSuggestPriority, useSuggestReply, useSummarizeTicket, useSimilarResolutions, useAnalyzeSentiment, } from '@/hooks/useAI';
import { useTicketMessages } from '@/hooks/useTickets';
import { useToast } from '@/context/ToastContext';
import { CATEGORY_LABELS, PRIORITY_LABELS } from '@/utils/labels';
import { TICKET_CATEGORIES } from '@/constants/tickets'
function AIUnavailableNotice({ error }) {
    return (<Alert variant={error.status === 503 ? 'warning' : 'destructive'}>
      <AlertTriangle className="h-4 w-4"/>
      <AlertDescription>{error.message}</AlertDescription>
    </Alert>);
}
export function TicketAIPanel({ ticketId, onUseSuggestedReply }) {
    const { toast } = useToast();
    const { data: messages } = useTicketMessages(ticketId);
    const classify = useClassifyTicket(ticketId);
    const correctClassification = useCorrectClassification(ticketId);
    const suggestPriority = useSuggestPriority(ticketId);
    const summarize = useSummarizeTicket(ticketId);
    const suggestReply = useSuggestReply(ticketId);
    const similarResolutions = useSimilarResolutions(ticketId);
    const analyzeSentiment = useAnalyzeSentiment();
    const [classification, setClassification] = useState(null);
    const [priority, setPriority] = useState(null);
    const [summary, setSummary] = useState(null);
    const [reply, setReply] = useState(null);
    const [similar, setSimilar] = useState(null);
    const [sentiment, setSentiment] = useState(null);
    const lastClientMessage = [...(messages ?? [])].reverse().find((m) => !m.is_internal_note);
    function handle(promise, setResult, successTitle) {
        promise
            .then((result) => {
            setResult(result);
            toast({ title: successTitle, variant: 'success' });
        })
            .catch((err) => {
            toast({ title: 'IA indisponible', description: err.message, variant: err.status === 503 ? 'warning' : 'error' });
        });
    }
    return (<Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="h-4.5 w-4.5 text-brand-500"/>
          Assistant IA
        </CardTitle>
        <CardDescription>
          Chaque suggestion doit être relue avant usage. Rien n'est envoyé automatiquement au client.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        {/* Classification */}
        <section className="space-y-2">
          <div className="flex items-center justify-between">
            <p className="flex items-center gap-1.5 text-sm font-medium">
              <Tag className="h-4 w-4 text-muted-foreground"/>
              Classification
            </p>
            <Button size="sm" variant="outline" loading={classify.isPending} onClick={() => handle(classify.mutateAsync(), setClassification, 'Réclamation classifiée')}>
              Classifier
            </Button>
          </div>
          {classify.isError && <AIUnavailableNotice error={classify.error}/>}
          {classification && (<div className="space-y-2 rounded-lg border border-border bg-muted/40 p-3 text-sm">
              <div className="flex items-center justify-between">
                <span>
                  Catégorie suggérée : <Badge variant="info">{CATEGORY_LABELS[classification.category]}</Badge>
                </span>
                <span className="text-xs text-muted-foreground">
                  Confiance : {Math.round(classification.confidence * 100)}%
                </span>
              </div>
              <p className="text-xs text-muted-foreground">{classification.reasoning}</p>
              <div className="flex items-center gap-2 pt-1">
                <Select onValueChange={(category) => handle(correctClassification.mutateAsync(category), () => { }, 'Classification corrigée')}>
                  <SelectTrigger className="h-8 w-56 text-xs">
                    <SelectValue placeholder="Corriger manuellement..."/>
                  </SelectTrigger>
                  <SelectContent>
                    {TICKET_CATEGORIES.map((c) => (<SelectItem key={c} value={c}>
                        {CATEGORY_LABELS[c]}
                      </SelectItem>))}
                  </SelectContent>
                </Select>
              </div>
            </div>)}
        </section>

        {/* Priority */}
        <section className="space-y-2">
          <div className="flex items-center justify-between">
            <p className="flex items-center gap-1.5 text-sm font-medium">
              <Gauge className="h-4 w-4 text-muted-foreground"/>
              Priorité suggérée
            </p>
            <Button size="sm" variant="outline" loading={suggestPriority.isPending} onClick={() => handle(suggestPriority.mutateAsync(), setPriority, 'Priorité suggérée')}>
              Suggérer
            </Button>
          </div>
          {suggestPriority.isError && <AIUnavailableNotice error={suggestPriority.error}/>}
          {priority && (<div className="space-y-1 rounded-lg border border-border bg-muted/40 p-3 text-sm">
              <div className="flex items-center justify-between">
                <span>
                  Suggestion : <Badge variant="warning">{PRIORITY_LABELS[priority.priority]}</Badge>
                </span>
                <span className="text-xs text-muted-foreground">Confiance : {Math.round(priority.confidence * 100)}%</span>
              </div>
              <p className="text-xs text-muted-foreground">{priority.reasoning}</p>
              <p className="text-xs italic text-muted-foreground">
                Suggestion uniquement — modifiez la priorité de la réclamation manuellement si vous l'approuvez.
              </p>
            </div>)}
        </section>

        {/* Sentiment */}
        <section className="space-y-2">
          <div className="flex items-center justify-between">
            <p className="flex items-center gap-1.5 text-sm font-medium">
              <Smile className="h-4 w-4 text-muted-foreground"/>
              Sentiment (dernier message client)
            </p>
            <Button size="sm" variant="outline" disabled={!lastClientMessage} loading={analyzeSentiment.isPending} onClick={() => lastClientMessage &&
            handle(analyzeSentiment.mutateAsync(lastClientMessage.id), setSentiment, 'Sentiment analysé')}>
              Analyser
            </Button>
          </div>
          {analyzeSentiment.isError && <AIUnavailableNotice error={analyzeSentiment.error}/>}
          {sentiment && (<div className="rounded-lg border border-border bg-muted/40 p-3 text-sm">
              Sentiment :{' '}
              <Badge variant={sentiment.sentiment === 'negative' ? 'danger' : sentiment.sentiment === 'positive' ? 'success' : 'neutral'}>
                {sentiment.sentiment === 'positive' ? 'Positif' : sentiment.sentiment === 'negative' ? 'Négatif' : 'Neutre'}
              </Badge>{' '}
              <span className="text-xs text-muted-foreground">({Math.round(sentiment.confidence * 100)}% confiance)</span>
            </div>)}
        </section>

        {/* Suggested reply */}
        <section className="space-y-2">
          <div className="flex items-center justify-between">
            <p className="flex items-center gap-1.5 text-sm font-medium">
              <MessageSquareText className="h-4 w-4 text-muted-foreground"/>
              Réponse suggérée
            </p>
            <Button size="sm" variant="outline" loading={suggestReply.isPending} onClick={() => handle(suggestReply.mutateAsync(), setReply, 'Brouillon généré')}>
              Générer
            </Button>
          </div>
          {suggestReply.isError && <AIUnavailableNotice error={suggestReply.error}/>}
          {reply && (<div className="space-y-2 rounded-lg border border-border bg-muted/40 p-3 text-sm">
              <p className="whitespace-pre-wrap text-foreground">{reply.suggestion}</p>
              <Button size="sm" onClick={() => onUseSuggestedReply(reply.suggestion)}>
                <CheckCircle2 className="h-3.5 w-3.5"/>
                Utiliser comme brouillon
              </Button>
              <p className="text-xs italic text-muted-foreground">
                Vous pourrez modifier le texte avant envoi — rien n'est envoyé automatiquement.
              </p>
            </div>)}
        </section>

        {/* Summary */}
        <section className="space-y-2">
          <div className="flex items-center justify-between">
            <p className="flex items-center gap-1.5 text-sm font-medium">
              <FileText className="h-4 w-4 text-muted-foreground"/>
              Résumé de la réclamation
            </p>
            <Button size="sm" variant="outline" loading={summarize.isPending} onClick={() => handle(summarize.mutateAsync(), setSummary, 'Résumé généré')}>
              Résumer
            </Button>
          </div>
          {summarize.isError && <AIUnavailableNotice error={summarize.error}/>}
          {summary && (<div className="space-y-2 rounded-lg border border-border bg-muted/40 p-3 text-xs">
              <p><span className="font-medium text-foreground">Problème initial : </span>{summary.original_problem}</p>
              <p><span className="font-medium text-foreground">Informations clés : </span>{summary.key_information}</p>
              <p><span className="font-medium text-foreground">Actions menées : </span>{summary.actions_taken}</p>
              <p><span className="font-medium text-foreground">Statut actuel : </span>{summary.current_status}</p>
              <p><span className="font-medium text-foreground">Actions restantes : </span>{summary.remaining_actions}</p>
            </div>)}
        </section>

        {/* Similar resolutions */}
        <section className="space-y-2">
          <div className="flex items-center justify-between">
            <p className="flex items-center gap-1.5 text-sm font-medium">
              <History className="h-4 w-4 text-muted-foreground"/>
              Réclamations résolues similaires
            </p>
            <Button size="sm" variant="outline" loading={similarResolutions.isPending} onClick={() => handle(similarResolutions.mutateAsync(), setSimilar, 'Recherche terminée')}>
              Rechercher
            </Button>
          </div>
          {similarResolutions.isError && <AIUnavailableNotice error={similarResolutions.error}/>}
          {similar && similar.length === 0 && (<p className="text-xs text-muted-foreground">Aucune résolution similaire trouvée pour le moment.</p>)}
          {similar && similar.length > 0 && (<div className="space-y-2">
              {similar.map((item) => (<div key={item.ticket_id} className="rounded-lg border border-border bg-muted/40 p-3 text-xs">
                  <div className="mb-1 flex items-center justify-between">
                    <span className="font-medium text-foreground">Réclamation #{item.ticket_id}</span>
                    <span className="text-muted-foreground">Similarité : {Math.round(item.similarity * 100)}%</span>
                  </div>
                  <p><span className="font-medium">Problème : </span>{item.problem_summary}</p>
                  <p><span className="font-medium">Solution : </span>{item.solution_summary}</p>
                </div>))}
            </div>)}
        </section>
      </CardContent>
    </Card>);
}
