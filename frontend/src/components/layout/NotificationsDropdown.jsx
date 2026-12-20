import { Bell, CheckCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger, } from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { useMarkAllNotificationsRead, useMarkNotificationRead, useNotificationsList, useUnreadCount } from '@/hooks/useNotifications';
import { NOTIFICATION_LABELS, notificationMessage } from '@/utils/labels';
import { formatRelative } from '@/utils/formatters';
import { cn } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';
import { roleHomeFor } from './nav-config';
export function NotificationsDropdown() {
    const { data: unread } = useUnreadCount();
    const { data: list, isLoading } = useNotificationsList();
    const markRead = useMarkNotificationRead();
    const markAllRead = useMarkAllNotificationsRead();
    const navigate = useNavigate();
    const { user } = useAuth();
    const count = unread?.count ?? 0;
    const notifications = list?.data ?? [];
    const handleClick = (id, ticketId) => {
        markRead.mutate(id);
        if (ticketId && user) {
            const base = roleHomeFor(user);
            navigate(`${base}/tickets/${ticketId}`);
        }
    };
    return (<DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" aria-label="Notifications">
          <Bell className="h-5 w-5"/>
          {count > 0 && (<span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger-500 px-1 text-[10px] font-semibold text-white">
              {count > 9 ? '9+' : count}
            </span>)}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80 p-0">
        <div className="flex items-center justify-between border-b border-border px-3 py-2.5">
          <p className="text-sm font-semibold">Notifications</p>
          {count > 0 && (<button onClick={() => markAllRead.mutate()} className="flex items-center gap-1 text-xs text-primary hover:underline">
              <CheckCheck className="h-3.5 w-3.5"/>
              Tout marquer comme lu
            </button>)}
        </div>

        <div className="max-h-96 overflow-y-auto scrollbar-thin">
          {isLoading && <p className="p-4 text-center text-sm text-muted-foreground">Chargement...</p>}
          {!isLoading && notifications.length === 0 && (<p className="p-6 text-center text-sm text-muted-foreground">Aucune notification pour le moment.</p>)}
          {notifications.map((n) => (<button key={n.id} onClick={() => handleClick(n.id, n.data.ticket_id)} className={cn('flex w-full flex-col gap-0.5 border-b border-border px-3 py-2.5 text-left text-sm last:border-0 hover:bg-accent', !n.read_at && 'bg-brand-50/60')}>
              <span className="flex items-center gap-2 font-medium text-foreground">
                {!n.read_at && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500"/>}
                {NOTIFICATION_LABELS[n.data.type] ?? 'Notification'}
              </span>
              <span className="text-xs text-muted-foreground">{notificationMessage(n.data.type, n.data)}</span>
              <span className="text-[11px] text-muted-foreground/70">{formatRelative(n.created_at)}</span>
            </button>))}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>);
}
