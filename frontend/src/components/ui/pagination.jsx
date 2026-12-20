import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
export function Pagination({ meta, onPageChange }) {
    if (meta.last_page <= 1)
        return null;
    return (<div className="flex flex-col items-center justify-between gap-3 border-t border-border px-4 py-3 sm:flex-row">
      <p className="text-sm text-muted-foreground">
        {meta.total === 0
            ? 'Aucun résultat'
            : `Affichage de ${meta.from ?? 0} à ${meta.to ?? 0} sur ${meta.total} résultats`}
      </p>
      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" disabled={meta.current_page <= 1} onClick={() => onPageChange(meta.current_page - 1)}>
          <ChevronLeft className="h-4 w-4"/>
          Précédent
        </Button>
        <span className="text-sm text-muted-foreground">
          Page {meta.current_page} / {meta.last_page}
        </span>
        <Button variant="outline" size="sm" disabled={meta.current_page >= meta.last_page} onClick={() => onPageChange(meta.current_page + 1)}>
          Suivant
          <ChevronRight className="h-4 w-4"/>
        </Button>
      </div>
    </div>);
}
