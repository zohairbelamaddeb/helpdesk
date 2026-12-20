import { AlertTriangle, RotateCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
export function ErrorState({ message, onRetry }) {
    return (<div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-danger-200 bg-danger-50 px-6 py-14 text-center">
      <AlertTriangle className="h-8 w-8 text-danger-500"/>
      <div className="space-y-1">
        <p className="font-medium text-danger-700">Une erreur est survenue</p>
        <p className="max-w-sm text-sm text-danger-600">
          {message ?? "Impossible de charger les données. Veuillez réessayer."}
        </p>
      </div>
      {onRetry && (<Button variant="outline" size="sm" onClick={onRetry}>
          <RotateCw className="h-4 w-4"/>
          Réessayer
        </Button>)}
    </div>);
}
