import { useState } from 'react';
import { Building2, Plus } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { SearchInput } from '@/components/shared/SearchInput';
import { LoadingBlock } from '@/components/shared/LoadingBlock';
import { ErrorState } from '@/components/shared/ErrorState';
import { EmptyState } from '@/components/shared/EmptyState';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Pagination } from '@/components/ui/pagination';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { CreateOrganizationDialog } from '@/components/organizations/CreateOrganizationDialog';
import { OrganizationDetailDialog } from '@/components/organizations/OrganizationDetailDialog';
import { useSuperAdminOrganizations, useUpdateOrganizationStatus } from '@/hooks/useSuperAdmin';
import { useToast } from '@/context/ToastContext';
import { ORGANIZATION_STATUS_LABELS } from '@/utils/labels';
import { formatDateShort } from '@/utils/formatters';
const ALL = '__all__';
export default function SuperAdminOrganizationsPage() {
    const { toast } = useToast();
    const [search, setSearch] = useState('');
    const [status, setStatus] = useState(ALL);
    const [page, setPage] = useState(1);
    const [selectedOrg, setSelectedOrg] = useState(null);
    const { data, isLoading, isError, refetch } = useSuperAdminOrganizations({
        search: search || undefined,
        status: status === ALL ? undefined : status,
        page,
        per_page: 15,
    });
    const updateStatus = useUpdateOrganizationStatus();
    const handleToggleStatus = async (id, currentStatus) => {
        const next = currentStatus === 'active' ? 'suspended' : 'active';
        try {
            await updateStatus.mutateAsync({ id, status: next });
            toast({ title: next === 'active' ? 'Organisation activée' : 'Organisation suspendue', variant: 'success' });
        }
        catch (err) {
            toast({ title: 'Échec', description: err.message, variant: 'error' });
        }
    };
    return (<div className="space-y-6">
      <PageHeader title="Organisations" description="Gérez toutes les organisations de la plateforme" actions={<CreateOrganizationDialog trigger={<Button><Plus className="h-4 w-4"/>Nouvelle organisation</Button>}/>}/>

      <div className="flex flex-col gap-3 sm:flex-row">
        <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Rechercher par nom..." className="sm:w-64"/>
        <Select value={status} onValueChange={(v) => { setStatus(v); setPage(1); }}>
          <SelectTrigger className="sm:w-48">
            <SelectValue placeholder="Statut"/>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Tous les statuts</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="suspended">Suspendue</SelectItem>
            <SelectItem value="pending">En attente</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading && <LoadingBlock rows={6}/>}
      {isError && <ErrorState onRetry={() => refetch()}/>}
      {!isLoading && !isError && data?.data.length === 0 && (<EmptyState icon={Building2} title="Aucune organisation trouvée"/>)}

      {!isLoading && data && data.data.length > 0 && (<div className="overflow-hidden rounded-xl border border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nom</TableHead>
                <TableHead>Identifiant</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead>Utilisateurs</TableHead>
                <TableHead>Réclamations</TableHead>
                <TableHead>Créée le</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.data.map((org) => (<TableRow key={org.id} className="cursor-pointer" onClick={() => setSelectedOrg(org)}>
                  <TableCell className="font-medium">{org.name}</TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">{org.slug}</TableCell>
                  <TableCell>
                    <Badge variant={org.status === 'active' ? 'success' : org.status === 'suspended' ? 'danger' : 'warning'}>
                      {ORGANIZATION_STATUS_LABELS[org.status]}
                    </Badge>
                  </TableCell>
                  <TableCell>{org.users_count ?? '—'}</TableCell>
                  <TableCell>{org.tickets_count ?? '—'}</TableCell>
                  <TableCell className="text-muted-foreground">{formatDateShort(org.created_at)}</TableCell>
                  <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                    <ConfirmDialog trigger={<Button variant="outline" size="sm">
                          {org.status === 'active' ? 'Suspendre' : 'Activer'}
                        </Button>} destructive={org.status === 'active'} title={org.status === 'active' ? "Suspendre l'organisation ?" : "Activer l'organisation ?"} description={org.status === 'active'
                    ? `Tous les utilisateurs de "${org.name}" perdront l'accès à la plateforme.`
                    : `Les utilisateurs de "${org.name}" retrouveront l'accès à la plateforme.`} confirmLabel={org.status === 'active' ? 'Suspendre' : 'Activer'} onConfirm={() => handleToggleStatus(org.id, org.status)}/>
                  </TableCell>
                </TableRow>))}
            </TableBody>
          </Table>
          <Pagination meta={data.meta} onPageChange={setPage}/>
        </div>)}

      <OrganizationDetailDialog organization={selectedOrg} open={!!selectedOrg} onOpenChange={(open) => !open && setSelectedOrg(null)}/>
    </div>);
}
