import { AlertCircle, WifiOff } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

export function AuthError({ error }) {
    if (!error) return null;
    const isNetworkError = error.isNetworkError;

    return (
      <Alert variant="destructive" className="rounded-2xl border-brand-200 bg-brand-50/90 px-4 py-3.5 text-brand-900">
        {isNetworkError
            ? <WifiOff className="h-4 w-4 text-brand-600" />
            : <AlertCircle className="h-4 w-4 text-brand-600" />}
        <AlertDescription className="leading-5">
          <span className="font-semibold">{isNetworkError ? 'Connexion au serveur impossible' : error.isServerError ? 'Erreur du serveur' : "L'inscription a échoué"}</span>
          <span className="mt-1 block text-brand-800">
            {isNetworkError
                ? 'Le serveur HelpDesk ne répond pas. Vérifiez que le backend est démarré et que vous êtes connecté au bon réseau.'
                : (error.message ?? String(error))}
          </span>
        </AlertDescription>
      </Alert>
    );
}
