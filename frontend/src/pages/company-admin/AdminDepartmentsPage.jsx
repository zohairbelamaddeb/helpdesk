import { Layers, Plus, Trash2, Users as UsersIcon } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { LoadingBlock } from '@/components/shared/LoadingBlock';
import { ErrorState } from '@/components/shared/ErrorState';
import { EmptyState } from '@/components/shared/EmptyState';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { DepartmentFormDialog } from '@/components/departments/DepartmentFormDialog';
import { AssignDepartmentAgentsDialog } from '@/components/departments/AssignDepartmentAgentsDialog';
import { useDeleteDepartment, useDepartments } from '@/hooks/useDepartments';
import { useToast } from '@/context/ToastContext';
import { CATEGORY_LABELS } from '@/utils/labels';
import { Pencil } from 'lucide-react';
export default function AdminDepartmentsPage() {
    const { data: departments, isLoading, isError, refetch } = useDepartments();
    const deleteDepartment = useDeleteDepartment();
    const { toast } = useToast();
    const handleDelete = async (id) => {
        try {
            await deleteDepartment.mutateAsync(id);
            toast({ title: 'Département supprimé', variant: 'success' });
        }
        catch (err) {
            toast({ title: 'Échec de la suppression', description: err.message, variant: 'error' });
        }
    };
    return (<div className="space-y-6">
      <PageHeader title="Départements" description="Organisez vos agents par spécialité pour un routage automatique des réclamations" actions={<DepartmentFormDialog trigger={<Button><Plus className="h-4 w-4"/>Nouveau département</Button>}/>}/>

      {isLoading && <LoadingBlock rows={3}/>}
      {isError && <ErrorState onRetry={() => refetch()}/>}
      {!isLoading && !isError && departments?.length === 0 && (<EmptyState icon={Layers} title="Aucun département" description="Créez votre premier département pour organiser vos agents."/>)}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {departments?.map((dept) => (<Card key={dept.id}>
            <CardHeader className="flex-row items-start justify-between space-y-0">
              <div>
                <CardTitle className="text-base">{dept.name}</CardTitle>
                <p className="mt-1 text-xs text-muted-foreground">{dept.agents_count ?? 0} agent(s)</p>
              </div>
              <Badge variant={dept.is_active ? 'success' : 'neutral'}>{dept.is_active ? 'Actif' : 'Inactif'}</Badge>
            </CardHeader>
            <CardContent className="space-y-3">
              {dept.description && <p className="text-sm text-muted-foreground">{dept.description}</p>}
              <div className="flex flex-wrap gap-1">
                {dept.categories?.map((c) => (<Badge key={c} variant="neutral">
                    {CATEGORY_LABELS[c]}
                  </Badge>))}
              </div>
              <div className="flex gap-2 pt-2">
                <AssignDepartmentAgentsDialog department={dept} trigger={<Button variant="outline" size="sm" className="flex-1">
                      <UsersIcon className="h-3.5 w-3.5"/>
                      Agents
                    </Button>}/>
                <DepartmentFormDialog department={dept} trigger={<Button variant="outline" size="icon" className="h-8 w-8">
                      <Pencil className="h-3.5 w-3.5"/>
                    </Button>}/>
                <ConfirmDialog trigger={<Button variant="outline" size="icon" className="h-8 w-8 text-destructive">
                      <Trash2 className="h-3.5 w-3.5"/>
                    </Button>} title="Supprimer ce département ?" description={`"${dept.name}" sera supprimé. Les réclamations déjà routées ne seront pas affectés.`} onConfirm={() => handleDelete(dept.id)}/>
              </div>
            </CardContent>
          </Card>))}
      </div>
    </div>);
}
