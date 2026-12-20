import { Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Breadcrumbs } from './Breadcrumbs';
import { NotificationsDropdown } from './NotificationsDropdown';
import { UserMenu } from './UserMenu';
export function Topbar({ onOpenMobileMenu }) {
    return (<header className="sticky top-0 z-30 flex h-[68px] items-center gap-3 border-b border-[#edf0f2] bg-white/95 px-4 backdrop-blur-xl sm:px-7">
      <Button variant="ghost" size="icon" className="rounded-xl text-stone-600 lg:hidden" onClick={onOpenMobileMenu} aria-label="Ouvrir le menu">
        <Menu className="h-5 w-5"/>
      </Button>

      <div className="min-w-0 flex-1">
        <Breadcrumbs />
      </div>

      <div className="flex items-center gap-1">
        <NotificationsDropdown />
        <UserMenu />
      </div>
    </header>);
}
