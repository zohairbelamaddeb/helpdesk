import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { roleHomeFor } from '@/components/layout/nav-config';
/**
 * Mirrors the backend's role middleware on the frontend for navigation
 * purposes only -- this is a UX guard, not a security boundary. The
 * actual authorization is enforced by the Laravel API on every request
 * regardless of what this component allows through.
 */
export function RoleRoute({ allow }) {
    const { user } = useAuth();
    if (!user)
        return null;
    const isActingAdmin = user.role === 'support_agent' && user.is_acting_admin && allow.includes('company_admin');
    if (!allow.includes(user.role) && !isActingAdmin) {
        return <Navigate to={roleHomeFor(user)} replace/>;
    }
    return <Outlet />;
}
