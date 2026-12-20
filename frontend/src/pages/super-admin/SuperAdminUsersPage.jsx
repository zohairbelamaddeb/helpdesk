import { useState } from 'react';
import { Users as UsersIcon } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { LoadingBlock } from '@/components/shared/LoadingBlock';
import { ErrorState } from '@/components/shared/ErrorState';
import { EmptyState } from '@/components/shared/EmptyState';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Pagination } from '@/components/ui/pagination';
import { useSuperAdminUsers } from '@/hooks/useSuperAdmin';
import { ROLE_LABELS } from '@/utils/labels';
const ALL = '__all__';
export default function SuperAdminUsersPage() {
    const [organizationId, setOrganizationId] = useState('');
    const [role, setRole] = useState(ALL);
    const [page, setPage] = useState(1);
    const { data, isLoading, isError, refetch } = useSuperAdminUsers({
        organization_id: organizationId ? Number(organizationId) : undefined,
        role: role === ALL ? undefined : role,
        page,
    });
    return (<div className="space-y-6">
      <PageHeader title="Utilisateurs de la plateforme" description="Tous les utilisateurs, toutes organisations confondues"/>

      <div className="flex flex-wrap items-end gap-3">
        <div className="space-y-1.5">
          <Label>ID Organisation</Label>
          <Input type="number" placeholder="Filtrer par ID..." className="w-40" value={organizationId} onChange={(e) => { setOrganizationId(e.target.value); setPage(1); }}/>
        </div>
        <div className="space-y-1.5">
          <Label>Rôle</Label>
          <Select value={role} onValueChange={(v) => { setRole(v); setPage(1); }}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Tous les rôles"/>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>Tous les rôles</SelectItem>
              <SelectItem value="company_admin">Administrateurs</SelectItem>
              <SelectItem value="support_agent">Agents support</SelectItem>
              <SelectItem value="client">Clients</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {isLoading && <LoadingBlock rows={6}/>}
      {isError && <ErrorState onRetry={() => refetch()}/>}
      {!isLoading && !isError && data?.data.length === 0 && <EmptyState icon={UsersIcon} title="Aucun utilisateur trouvé"/>}

      {!isLoading && data && data.data.length > 0 && (<div className="overflow-hidden rounded-xl border border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nom</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Organisation</TableHead>
                <TableHead>Rôle</TableHead>
                <TableHead>Statut</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.data.map((u) => (<TableRow key={u.id}>
                  <TableCell className="font-medium">{u.name}</TableCell>
                  <TableCell className="text-muted-foreground">{u.email}</TableCell>
                  <TableCell className="text-muted-foreground">{u.organization_id ?? '—'}</TableCell>
                  <TableCell>
                    <Badge variant="neutral">{ROLE_LABELS[u.role]}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={u.is_active ? 'success' : 'neutral'}>{u.is_active ? 'Actif' : 'Inactif'}</Badge>
                  </TableCell>
                </TableRow>))}
            </TableBody>
          </Table>
          <Pagination meta={data.meta} onPageChange={setPage}/>
        </div>)}
    </div>);
}
