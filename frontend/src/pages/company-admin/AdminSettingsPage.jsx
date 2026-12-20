import { useRef } from 'react';
import { useForm } from 'react-hook-form';
import { Building2, CreditCard, Copy, ExternalLink, Upload } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { LoadingPage } from '@/components/shared/LoadingBlock';
import { ErrorState } from '@/components/shared/ErrorState';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { useCurrentOrganization, useUpdateOrganization, useUploadOrganizationLogo } from '@/hooks/useOrganization';
import { useCurrentPlan } from '@/hooks/useSubscriptions';
import { useToast } from '@/context/ToastContext';
import { API_ASSET_BASE_URL } from '@/api/axios';
import { ORGANIZATION_STATUS_LABELS } from '@/utils/labels';
import { initials } from '@/utils/formatters';
export default function AdminSettingsPage() {
    const { data: organization, isLoading, isError, refetch } = useCurrentOrganization();
    const { data: planInfo } = useCurrentPlan();
    const updateOrganization = useUpdateOrganization();
    const uploadLogo = useUploadOrganizationLogo();
    const { toast } = useToast();
    const fileInputRef = useRef(null);
    const { register, handleSubmit, formState } = useForm({
        values: {
            name: organization?.name ?? '',
            contact_email: organization?.contact_email ?? '',
            contact_phone: organization?.contact_phone ?? '',
        },
    });
    if (isLoading)
        return <LoadingPage />;
    if (isError || !organization)
        return <ErrorState onRetry={() => refetch()}/>;
    const onSubmit = async (values) => {
        try {
            await updateOrganization.mutateAsync(values);
            toast({ title: 'Organisation mise à jour', variant: 'success' });
        }
        catch (err) {
            toast({ title: 'Échec de la mise à jour', description: err.message, variant: 'error' });
        }
    };
    const handleLogoUpload = async (file) => {
        try {
            await uploadLogo.mutateAsync(file);
            toast({ title: 'Logo mis à jour', variant: 'success' });
        }
        catch (err) {
            toast({ title: "Échec de l'envoi", description: err.message, variant: 'error' });
        }
    };
    const copyOrganizationCode = async () => {
        try {
            await navigator.clipboard.writeText(organization.slug);
            toast({ title: 'Code entreprise copié', description: 'Partagez-le avec vos clients pour leur inscription.', variant: 'success' });
        }
        catch {
            toast({ title: 'Copie impossible', description: `Code entreprise : ${organization.slug}`, variant: 'error' });
        }
    };
    const copyPortalLink = async () => {
        const portalLink = `${window.location.origin}/portal/${organization.slug}`;
        try {
            await navigator.clipboard.writeText(portalLink);
            toast({ title: 'Lien du portail copié', description: 'Envoyez ce lien à vos clients pour recevoir leurs réclamations.', variant: 'success' });
        }
        catch {
            toast({ title: 'Copie impossible', description: portalLink, variant: 'error' });
        }
    };
    const plan = planInfo?.subscription?.plan;
    return (<div className="space-y-6">
      <PageHeader title="Paramètres de l'organisation" description="Gérez les informations de votre entreprise"/>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-sm">
            <Building2 className="h-4 w-4 text-muted-foreground"/>
            Informations générales
          </CardTitle>
          <CardDescription className="flex flex-wrap items-center gap-2">
            <span>Code entreprise pour l’inscription client :</span>
            <code className="rounded-md bg-muted px-2 py-1 font-mono text-xs text-foreground">{organization.slug}</code>
            <Button type="button" variant="outline" size="sm" onClick={copyOrganizationCode}>
              <Copy className="h-3.5 w-3.5" />
              Copier le code
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={copyPortalLink}>
              <Copy className="h-3.5 w-3.5" />
              Copier le lien client
            </Button>
            <Button asChild type="button" variant="ghost" size="sm">
              <a href={`/portal/${organization.slug}`} target="_blank" rel="noreferrer"><ExternalLink className="h-3.5 w-3.5" />Ouvrir</a>
            </Button>
            <Badge variant={organization.status === 'active' ? 'success' : 'danger'}>
              {ORGANIZATION_STATUS_LABELS[organization.status]}
            </Badge>
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16">
              <AvatarImage src={organization.logo_path ? `${API_ASSET_BASE_URL}/${organization.logo_path.replace(/^\//, '')}` : undefined}/>
              <AvatarFallback className="text-lg">{initials(organization.name)}</AvatarFallback>
            </Avatar>
            <div>
              <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()} loading={uploadLogo.isPending}>
                <Upload className="h-3.5 w-3.5"/>
                Changer le logo
              </Button>
              <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && handleLogoUpload(e.target.files[0])}/>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="org-name">Nom de l'organisation</Label>
                <Input id="org-name" {...register('name')}/>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="org-email">Email de contact</Label>
                <Input id="org-email" type="email" {...register('contact_email')}/>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="org-phone">Téléphone</Label>
                <Input id="org-phone" {...register('contact_phone')}/>
              </div>
            </div>
            <Button type="submit" loading={formState.isSubmitting}>
              Enregistrer
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-sm">
            <CreditCard className="h-4 w-4 text-muted-foreground"/>
            Abonnement actuel
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {plan ? (<>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-foreground">{plan.display_name}</p>
                  <p className="text-sm text-muted-foreground">
                    {Number(plan.price_monthly) === 0 ? 'Gratuit' : `${plan.price_monthly} € / mois`}
                  </p>
                </div>
                <Badge variant="info">{planInfo?.subscription?.status}</Badge>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Agents</span>
                  <span>
                    {planInfo?.current_agent_count} {plan.max_agents ? `/ ${plan.max_agents}` : '(illimité)'}
                  </span>
                </div>
                {plan.max_agents && (<Progress value={((planInfo?.current_agent_count ?? 0) / plan.max_agents) * 100}/>)}
              </div>
              {planInfo?.agent_limit_reached && (<Badge variant="warning">Limite d'agents atteinte — contactez le support pour mettre à niveau</Badge>)}
              {planInfo?.ticket_limit_reached && (<Badge variant="warning">Limite mensuelle de réclamations atteinte</Badge>)}
            </>) : (<p className="text-sm text-muted-foreground">Aucun abonnement actif.</p>)}
        </CardContent>
      </Card>
    </div>);
}
