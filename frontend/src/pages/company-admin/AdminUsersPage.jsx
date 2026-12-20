import { useState } from 'react';
import { Mail, Plus, Trash2, UserCheck, UserX } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { SearchInput } from '@/components/shared/SearchInput';
import { LoadingBlock } from '@/components/shared/LoadingBlock';
import { ErrorState } from '@/components/shared/ErrorState';
import { EmptyState } from '@/components/shared/EmptyState';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { Pagination } from '@/components/ui/pagination';
import { InviteUserDialog } from '@/components/users/InviteUserDialog';
import { EditUserDialog } from '@/components/users/EditUserDialog';
import { useDeleteUser, useUsersList } from '@/hooks/useUsers';
import { useInvitations, useRevokeInvitation } from '@/hooks/useInvitations';
import { useToast } from '@/context/ToastContext';
import { useAuth } from '@/context/AuthContext';
import { ROLE_LABELS } from '@/utils/labels';
import { formatDate } from '@/utils/formatters';
import { Users as UsersIcon } from 'lucide-react';
const ALL = '__all__';
export default function AdminUsersPage() {
    const { toast } = useToast();
    const { user: currentUser } = useAuth();
    const [search, setSearch] = useState('');
    const [role, setRole] = useState(ALL);
    const [page, setPage] = useState(1);
    const { data, isLoading, isError, refetch } = useUsersList({
        search: search || undefined,
        role: role === ALL ? undefined : role,
        page,
        per_page: 15,
    });
    const { data: invitations } = useInvitations();
    const deleteUser = useDeleteUser();
    const revokeInvitation = useRevokeInvitation();
    const handleDelete = async (id) => {
        try {
            await deleteUser.mutateAsync(id);
            toast({ title: 'Utilisateur retiré', variant: 'success' });
        }
        catch (err) {
            toast({ title: 'Échec de la suppression', description: err.message, variant: 'error' });
        }
    };
    const handleRevoke = async (id) => {
        try {
            await revokeInvitation.mutateAsync(id);
            toast({ title: 'Invitation révoquée', variant: 'success' });
        }
        catch (err) {
            toast({ title: 'Échec', description: err.message, variant: 'error' });
        }
    };
    return (<div className="space-y-6">
      <PageHeader title="Agents & Utilisateurs" description="Gérez les membres de votre organisation" actions={<InviteUserDialog trigger={<Button><Plus className="h-4 w-4"/>Inviter</Button>}/>}/>

      <Tabs defaultValue="users">
        <TabsList>
          <TabsTrigger value="users">Utilisateurs</TabsTrigger>
          <TabsTrigger value="invitations">
            Invitations en attente {invitations && invitations.data.length > 0 && `(${invitations.data.length})`}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="users" className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Rechercher par nom..." className="sm:w-64"/>
            <Select value={role} onValueChange={(v) => { setRole(v); setPage(1); }}>
              <SelectTrigger className="sm:w-48">
                <SelectValue placeholder="Rôle"/>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>Tous les rôles</SelectItem>
                <SelectItem value="company_admin">Administrateurs</SelectItem>
                <SelectItem value="support_agent">Agents support</SelectItem>
                <SelectItem value="client">Clients</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {isLoading && <LoadingBlock rows={6}/>}
          {isError && <ErrorState onRetry={() => refetch()}/>}
          {!isLoading && !isError && data?.data.length === 0 && (<EmptyState icon={UsersIcon} title="Aucun utilisateur trouvé"/>)}

          {!isLoading && data && data.data.length > 0 && (<div className="overflow-hidden rounded-xl border border-border bg-card">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nom</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Rôle</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead>Charge actuelle</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.data.map((u) => (<TableRow key={u.id}>
                      <TableCell className="font-medium">{u.name}</TableCell>
                      <TableCell className="text-muted-foreground">{u.email}</TableCell>
                      <TableCell>
                        <Badge variant="neutral">{ROLE_LABELS[u.role]}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={u.is_active ? 'success' : 'neutral'}>{u.is_active ? 'Actif' : 'Inactif'}</Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {u.role === 'support_agent' ? `${u.active_tickets_count ?? 0} réclamations actives` : '—'}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <EditUserDialog user={u} trigger={<Button variant="ghost" size="icon" className="h-8 w-8">
                                {u.is_active ? <UserCheck className="h-4 w-4"/> : <UserX className="h-4 w-4"/>}
                              </Button>}/>
                          {u.id !== currentUser?.id && <ConfirmDialog trigger={<Button variant="ghost" size="icon" className="h-8 w-8 text-destructive">
                                <Trash2 className="h-4 w-4"/>
                              </Button>} title="Retirer cet utilisateur ?" description={`${u.name} sera désactivé puis retiré de l'organisation.`} onConfirm={() => handleDelete(u.id)}/>}
                        </div>
                      </TableCell>
                    </TableRow>))}
                </TableBody>
              </Table>
              <Pagination meta={data.meta} onPageChange={setPage}/>
            </div>)}
        </TabsContent>

        <TabsContent value="invitations">
          {!invitations || invitations.data.length === 0 ? (<EmptyState icon={Mail} title="Aucune invitation en attente"/>) : (<div className="overflow-hidden rounded-xl border border-border bg-card">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Email</TableHead>
                    <TableHead>Rôle</TableHead>
                    <TableHead>Expire le</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {invitations.data.map((inv) => (<TableRow key={inv.id}>
                      <TableCell>{inv.email}</TableCell>
                      <TableCell>
                        <Badge variant="neutral">{ROLE_LABELS[inv.role]}</Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{formatDate(inv.expires_at)}</TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm" onClick={() => handleRevoke(inv.id)}>
                          Révoquer
                        </Button>
                      </TableCell>
                    </TableRow>))}
                </TableBody>
              </Table>
            </div>)}
        </TabsContent>
      </Tabs>
    </div>);
}
