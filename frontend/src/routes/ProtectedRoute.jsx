import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { LifeBuoy } from 'lucide-react';
export function ProtectedRoute() {
    const { isAuthenticated, isBootstrapping } = useAuth();
    const location = useLocation();
    if (isBootstrapping) {
        return (<div className="flex h-screen flex-col items-center justify-center gap-3 bg-background">
        <div className="flex h-10 w-10 animate-pulse items-center justify-center rounded-xl bg-brand-600 text-white">
          <LifeBuoy className="h-5 w-5"/>
        </div>
        <p className="text-sm text-muted-foreground">Chargement de votre session...</p>
      </div>);
    }
    if (!isAuthenticated) {
        return <Navigate to="/login" state={{ from: location }} replace/>;
    }
    return <Outlet />;
}
