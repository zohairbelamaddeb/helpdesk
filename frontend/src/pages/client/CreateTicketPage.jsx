import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { Building2, Info, Send, ShieldCheck } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useCreateTicket } from '@/hooks/useTickets';
import { useCurrentOrganization } from '@/hooks/useOrganization';
import { useToast } from '@/context/ToastContext';
import { CATEGORY_LABELS, PRIORITY_LABELS } from '@/utils/labels';
import { TICKET_CATEGORIES, TICKET_PRIORITIES } from '@/constants/tickets';

const schema = z.object({
    title: z.string().trim().min(5, 'Le sujet doit contenir au moins 5 caractères').max(255, 'Le sujet est trop long.'),
    description: z.string().trim().min(10, 'Merci de décrire votre problème plus en détail').max(10000, 'La description ne peut pas dépasser 10 000 caractères.'),
    category: z.string().optional(),
    priority: z.string().optional(),
});

export default function CreateTicketPage() {
    const navigate = useNavigate();
    const { toast } = useToast();
    const createTicket = useCreateTicket();
    const { data: organization } = useCurrentOrganization();
    const { register, handleSubmit, setValue, watch, setError, formState: { errors, isSubmitting }, } = useForm({ resolver: zodResolver(schema) });
    const descriptionLength = watch('description')?.length ?? 0;

    const onSubmit = async (values) => {
        try {
            const ticket = await createTicket.mutateAsync({
                title: values.title,
                description: values.description,
                category: values.category || undefined,
                priority: values.priority || undefined,
            });
            toast({
                title: 'Réclamation envoyée',
                description: `Votre référence de suivi : ${ticket.reference}`,
                variant: 'success',
            });
            navigate(`/client/tickets/${ticket.id}`);
        }
        catch (error) {
            if (error.fieldErrors) {
                Object.entries(error.fieldErrors).forEach(([field, messages]) => setError(field, { message: messages[0] }));
            }
            else {
                toast({ title: 'Envoi impossible', description: error.message, variant: 'error' });
            }
        }
    };

    return (
      <div className="mx-auto max-w-4xl space-y-7">
        <PageHeader
          title="Déposer une réclamation"
          description="Expliquez-nous ce qui s’est passé. Vous pourrez suivre la réponse de l’équipe ici."
        />

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
          <Card className="overflow-hidden">
            <CardHeader className="border-b border-stone-100 bg-white pb-5">
              <div className="flex items-start gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
                  <Building2 className="h-5 w-5" />
                </span>
                <div>
                  <CardTitle className="text-base">Votre demande</CardTitle>
                  <CardDescription className="mt-1">
                    Envoyée à <span className="font-medium text-stone-700">{organization?.name ?? 'votre entreprise'}</span>
                  </CardDescription>
                </div>
              </div>
            </CardHeader>

            <CardContent className="pt-6">
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="title">Sujet de la réclamation</Label>
                  <Input id="title" maxLength={255} placeholder="Ex. Je n’arrive pas à accéder à mon compte" aria-invalid={!!errors.title} {...register('title')} />
                  {errors.title && <p className="text-xs font-medium text-danger-600">{errors.title.message}</p>}
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-3">
                    <Label htmlFor="description">Décrivez le problème</Label>
                    <span className="text-[11px] text-stone-400">{descriptionLength.toLocaleString('fr-FR')} / 10 000</span>
                  </div>
                  <Textarea
                    id="description"
                    rows={7}
                    maxLength={10000}
                    placeholder="Que s’est-il passé ? Depuis quand ? Qu’attendiez-vous ? Ajoutez tout détail qui pourra aider l’équipe à vous répondre."
                    aria-invalid={!!errors.description}
                    className="min-h-44 resize-y rounded-xl border-stone-200 bg-white leading-6 focus-visible:ring-brand-200"
                    {...register('description')}
                  />
                  {errors.description && <p className="text-xs font-medium text-danger-600">{errors.description.message}</p>}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Catégorie <span className="font-normal text-stone-400">(facultatif)</span></Label>
                    <Select value={watch('category')} onValueChange={(value) => setValue('category', value, { shouldDirty: true, shouldValidate: true })}>
                      <SelectTrigger className="h-11 rounded-xl border-stone-200 bg-white">
                        <SelectValue placeholder="Laisser l’équipe classifier" />
                      </SelectTrigger>
                      <SelectContent>
                        {TICKET_CATEGORIES.map((category) => (
                          <SelectItem key={category} value={category}>{CATEGORY_LABELS[category]}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-stone-500">L’équipe pourra corriger cette catégorie si nécessaire.</p>
                  </div>

                  <div className="space-y-2">
                    <Label>Importance <span className="font-normal text-stone-400">(facultatif)</span></Label>
                    <Select value={watch('priority')} onValueChange={(value) => setValue('priority', value, { shouldDirty: true, shouldValidate: true })}>
                      <SelectTrigger className="h-11 rounded-xl border-stone-200 bg-white">
                        <SelectValue placeholder="Importance normale" />
                      </SelectTrigger>
                      <SelectContent>
                        {TICKET_PRIORITIES.map((priority) => (
                          <SelectItem key={priority} value={priority}>{PRIORITY_LABELS[priority]}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <Alert variant="info" className="rounded-xl border-brand-100 bg-brand-50/70 text-brand-800">
                  <Info className="h-4 w-4" />
                  <AlertDescription className="text-xs leading-5">
                    Votre réclamation sera transmise uniquement à l’équipe support de {organization?.name ?? 'votre entreprise'}.
                  </AlertDescription>
                </Alert>

                <div className="flex flex-col-reverse gap-3 border-t border-stone-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
                  <p className="flex items-center gap-1.5 text-xs text-stone-500"><ShieldCheck className="h-4 w-4 text-brand-600" />Vos échanges restent privés</p>
                  <Button type="submit" loading={isSubmitting} className="h-11 rounded-xl px-5">
                    <Send className="h-4 w-4" />Envoyer la réclamation
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <aside className="space-y-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Après l’envoi</CardTitle>
                <CardDescription>Vous gardez le contrôle de votre demande.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <div className="flex gap-3"><span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xs font-semibold text-brand-700">1</span><p className="leading-5 text-stone-600">Un numéro de référence confirme la création.</p></div>
                <div className="flex gap-3"><span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xs font-semibold text-brand-700">2</span><p className="leading-5 text-stone-600">L’équipe support examine votre demande.</p></div>
                <div className="flex gap-3"><span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xs font-semibold text-brand-700">3</span><p className="leading-5 text-stone-600">Retrouvez les réponses dans « Mes réclamations ».</p></div>
              </CardContent>
            </Card>
          </aside>
        </div>
      </div>
    );
}
