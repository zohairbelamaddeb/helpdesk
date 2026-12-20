import { CreditCard, Pencil, Plus, Users } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { LoadingBlock } from '@/components/shared/LoadingBlock';
import { ErrorState } from '@/components/shared/ErrorState';
import { EmptyState } from '@/components/shared/EmptyState';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { PlanFormDialog } from '@/components/subscriptions/PlanFormDialog';
import { AssignPlanDialog } from '@/components/subscriptions/AssignPlanDialog';
import { usePlans } from '@/hooks/useSubscriptions';
export default function SuperAdminPlansPage() {
    const { data: plans, isLoading, isError, refetch } = usePlans();
    return (<div className="space-y-6">
      <PageHeader title="Plans d'abonnement" description="Gérez les plans disponibles et assignez-les aux organisations" actions={<div className="flex gap-2">
            {plans && plans.length > 0 && (<AssignPlanDialog plans={plans} trigger={<Button variant="outline"><Users className="h-4 w-4"/>Assigner à une organisation</Button>}/>)}
            <PlanFormDialog trigger={<Button><Plus className="h-4 w-4"/>Nouveau plan</Button>}/>
          </div>}/>

      {isLoading && <LoadingBlock rows={3}/>}
      {isError && <ErrorState onRetry={() => refetch()}/>}
      {!isLoading && !isError && plans?.length === 0 && <EmptyState icon={CreditCard} title="Aucun plan configuré"/>}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {plans?.map((plan) => (<Card key={plan.id}>
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <CardTitle className="text-base">{plan.display_name}</CardTitle>
              <Badge variant={plan.is_active ? 'success' : 'neutral'}>{plan.is_active ? 'Actif' : 'Inactif'}</Badge>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-2xl font-semibold text-foreground">
                {Number(plan.price_monthly) === 0 ? 'Gratuit' : `${plan.price_monthly} € /mois`}
              </p>
              <div className="space-y-1 text-sm text-muted-foreground">
                <p>Agents max : {plan.max_agents ?? 'Illimité'}</p>
                <p>Réclamations/mois : {plan.monthly_ticket_limit ?? 'Illimité'}</p>
              </div>
              <PlanFormDialog plan={plan} trigger={<Button variant="outline" size="sm" className="w-full">
                    <Pencil className="h-3.5 w-3.5"/>
                    Modifier
                  </Button>}/>
            </CardContent>
          </Card>))}
      </div>
    </div>);
}
