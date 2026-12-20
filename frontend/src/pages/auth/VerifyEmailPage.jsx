import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { CheckCircle2, Loader2, XCircle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { AuthLayout } from './AuthLayout';
import { authApi } from '@/api/auth.api';
export default function VerifyEmailPage() {
    const { id, hash } = useParams();
    const location = useLocation();
    const isVerified = new URLSearchParams(location.search).get('verified') === '1';
    const successMessage = 'Votre adresse email a été vérifiée avec succès.';
    const invalidLink = !isVerified && (!id || !hash);
    const [status, setStatus] = useState(isVerified ? 'success' : 'loading');
    const [message, setMessage] = useState(isVerified ? successMessage : '');
    useEffect(() => {
        if (isVerified || !id || !hash)
            return;
        authApi
            .verifyEmail(id, hash, location.search)
            .then(() => {
            setStatus('success');
            setMessage('Votre adresse email a été vérifiée avec succès.');
        })
            .catch((err) => {
            setStatus('error');
            setMessage(err.message);
        });
    }, [id, hash, isVerified, location.search]);
    const visibleStatus = isVerified ? 'success' : invalidLink ? 'error' : status;
    const visibleMessage = isVerified ? successMessage : invalidLink ? 'Lien de vérification invalide.' : message;
    return (<AuthLayout title="Vérification de l'email">
      {visibleStatus === 'loading' && (<div className="flex flex-col items-center gap-3 py-6 text-muted-foreground">
          <Loader2 className="h-6 w-6 animate-spin"/>
          <p className="text-sm">Vérification en cours...</p>
        </div>)}
      {visibleStatus === 'success' && (<Alert variant="success">
          <CheckCircle2 className="h-4 w-4"/>
          <AlertDescription>{visibleMessage}</AlertDescription>
        </Alert>)}
      {visibleStatus === 'error' && (<Alert variant="destructive">
          <XCircle className="h-4 w-4"/>
          <AlertDescription>{visibleMessage}</AlertDescription>
        </Alert>)}
      <Button asChild className="mt-4 w-full">
        <Link to="/login">Retour à la connexion</Link>
      </Button>
    </AuthLayout>);
}
