import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { ORGANIZATION_STATUS_LABELS } from '@/utils/labels';
import { formatDate } from '@/utils/formatters';
/**
 * NOTE: the backend does not expose a GET /super-admin/organizations/{id}
 * endpoint -- only the list endpoint, which already returns every field
 * this dialog shows (OrganizationResource has no extra fields reserved
 * for a "detail" view). So this reuses the row's already-fetched data
 * rather than making an extra request to an endpoint that doesn't exist.
 */
export function OrganizationDetailDialog({ organization, open, onOpenChange, }) {
    return (<Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        {organization && (<>
            <DialogHeader>
              <DialogTitle>{organization.name}</DialogTitle>
              <DialogDescription>{organization.slug}</DialogDescription>
            </DialogHeader>
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Statut</span>
                <Badge variant={organization.status === 'active' ? 'success' : organization.status === 'suspended' ? 'danger' : 'warning'}>
                  {ORGANIZATION_STATUS_LABELS[organization.status]}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Email de contact</span>
                <span>{organization.contact_email ?? '—'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Téléphone</span>
                <span>{organization.contact_phone ?? '—'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Utilisateurs</span>
                <span>{organization.users_count ?? '—'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Réclamations</span>
                <span>{organization.tickets_count ?? '—'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Créée le</span>
                <span>{formatDate(organization.created_at)}</span>
              </div>
            </div>
          </>)}
      </DialogContent>
    </Dialog>);
}
