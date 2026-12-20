import { Fragment } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';
import { useBreadcrumbContext } from '@/context/BreadcrumbContext';
const SEGMENT_LABELS = {
    'super-admin': 'Super Admin',
    admin: 'Administration',
    agent: 'Agent',
    client: 'Espace client',
    tickets: 'Réclamations',
    new: 'Nouveau',
    users: 'Utilisateurs',
    organizations: 'Organisations',
    plans: 'Plans',
    departments: 'Départements',
    sla: 'SLA',
    analytics: 'Analytique',
    'knowledge-base': 'Base de connaissances',
    feedback: 'Satisfaction client',
    settings: 'Paramètres',
    ai: 'Assistant IA',
    profile: 'Mon profil',
};
function isNumeric(segment) {
    return /^\d+$/.test(segment);
}
export function Breadcrumbs() {
    const location = useLocation();
    const { dynamicLabel } = useBreadcrumbContext();
    const segments = location.pathname.split('/').filter(Boolean);
    if (segments.length === 0)
        return null;
    return (<nav aria-label="Fil d'Ariane" className="flex items-center gap-1 text-sm text-muted-foreground">
      <Link to="/" className="flex items-center hover:text-foreground">
        <Home className="h-3.5 w-3.5"/>
      </Link>
      {segments.map((segment, index) => {
            const path = '/' + segments.slice(0, index + 1).join('/');
            const isLast = index === segments.length - 1;
            const label = isNumeric(segment)
                ? (dynamicLabel ?? 'Détails')
                : (SEGMENT_LABELS[segment] ?? segment.charAt(0).toUpperCase() + segment.slice(1));
            return (<Fragment key={path}>
            <ChevronRight className="h-3.5 w-3.5 shrink-0"/>
            {isLast ? (<span className="font-medium text-foreground">{label}</span>) : (<Link to={path} className="hover:text-foreground">
                {label}
              </Link>)}
          </Fragment>);
        })}
    </nav>);
}
