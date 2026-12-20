import { useNavigate } from 'react-router-dom';
import { LogOut, Settings, User as UserIcon } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger, } from '@/components/ui/dropdown-menu';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { initials } from '@/utils/formatters';
import { ROLE_LABELS } from '@/utils/labels';
export function UserMenu() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const { toast } = useToast();
    if (!user)
        return null;
    const handleLogout = async () => {
        try {
            await logout();
            toast({ title: 'Déconnexion réussie', variant: 'success' });
        }
        catch {
            // logout() already clears the local session even if the API call fails
        }
        finally {
            navigate('/login');
        }
    };
    return (<DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="flex items-center gap-2.5 rounded-full outline-none ring-offset-2 transition hover:bg-stone-50 focus-visible:ring-2 focus-visible:ring-ring sm:pl-2">
          <span className="hidden text-right sm:block">
            <span className="block max-w-36 truncate text-xs font-semibold text-stone-800">{user.name}</span>
            <span className="block max-w-36 truncate text-[11px] text-stone-500">{ROLE_LABELS[user.role]}</span>
          </span>
          <Avatar className="h-9 w-9 ring-2 ring-white">
            <AvatarFallback>{initials(user.name)}</AvatarFallback>
          </Avatar>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="font-normal">
          <p className="truncate text-sm font-medium text-foreground">{user.name}</p>
          <p className="truncate text-xs text-muted-foreground">{user.email}</p>
          <p className="mt-1 text-xs text-muted-foreground">{ROLE_LABELS[user.role]}</p>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => navigate('/profile')}>
          <UserIcon className="h-4 w-4"/>
          Mon profil
        </DropdownMenuItem>
        {(user.role === 'company_admin' || user.is_acting_admin) && (<DropdownMenuItem onClick={() => navigate('/admin/settings')}>
            <Settings className="h-4 w-4"/>
            Paramètres de l'organisation
          </DropdownMenuItem>)}
        <DropdownMenuSeparator />
        <DropdownMenuItem destructive onClick={handleLogout}>
          <LogOut className="h-4 w-4"/>
          Déconnexion
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>);
}
