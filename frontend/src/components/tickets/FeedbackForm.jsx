import { useState } from 'react';
import { Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useSubmitFeedback } from '@/hooks/useTickets';
import { useToast } from '@/context/ToastContext';
import { cn } from '@/lib/utils';
export function FeedbackForm({ ticketId }) {
    const [rating, setRating] = useState(0);
    const [hovered, setHovered] = useState(0);
    const [comment, setComment] = useState('');
    const [submitted, setSubmitted] = useState(false);
    const submitFeedback = useSubmitFeedback(ticketId);
    const { toast } = useToast();
    const handleSubmit = async () => {
        if (rating === 0) {
            toast({ title: 'Veuillez sélectionner une note', variant: 'warning' });
            return;
        }
        try {
            await submitFeedback.mutateAsync({ rating, comment: comment || undefined });
            setSubmitted(true);
            toast({ title: 'Merci pour votre retour !', variant: 'success' });
        }
        catch (err) {
            const apiError = err;
            // 409 Conflict means feedback was already submitted for this ticket
            // (e.g. in an earlier session) -- the backend allows only one rating
            // per ticket. Rather than show a generic error and let the client
            // retry forever against the same conflict, switch to the
            // "already submitted" confirmation view.
            if (apiError.status === 409) {
                setSubmitted(true);
                return;
            }
            toast({ title: "Échec de l'envoi", description: apiError.message, variant: 'error' });
        }
    };
    if (submitted) {
        return (<Card className="border-success-200 bg-success-50">
        <CardContent className="flex items-center gap-3 pt-5">
          <Star className="h-5 w-5 fill-success-600 text-success-600"/>
          <p className="text-sm text-success-700">
            Votre évaluation a bien été enregistrée pour cette réclamation. Merci pour votre retour !
          </p>
        </CardContent>
      </Card>);
    }
    return (<Card>
      <CardHeader>
        <CardTitle>Évaluer cette réclamation</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((value) => (<button key={value} onMouseEnter={() => setHovered(value)} onMouseLeave={() => setHovered(0)} onClick={() => setRating(value)} aria-label={`${value} étoiles`}>
              <Star className={cn('h-7 w-7 transition-colors', (hovered || rating) >= value ? 'fill-warning-500 text-warning-500' : 'text-muted-foreground')}/>
            </button>))}
        </div>
        <Textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Un commentaire sur votre expérience (facultatif)" rows={3}/>
        <Button onClick={handleSubmit} loading={submitFeedback.isPending}>
          Envoyer mon évaluation
        </Button>
      </CardContent>
    </Card>);
}
