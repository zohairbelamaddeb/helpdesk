import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { useAuth } from '@/context/AuthContext';
import { BreadcrumbProvider } from '@/context/BreadcrumbContext';
export function AppShell() {
    const { user } = useAuth();
    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    if (!user)
        return null;
    return (<BreadcrumbProvider>
      <div className="h-screen overflow-hidden bg-[linear-gradient(135deg,#fff6f2_0%,#fff9f2_46%,#fdf5f7_100%)] p-0">
        <div className="flex h-full min-h-0 w-full overflow-hidden bg-white">
          <Sidebar role={user.role} isActingAdmin={user.is_acting_admin} collapsed={collapsed} onToggleCollapsed={() => setCollapsed((c) => !c)} mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)}/>

          <div className="flex min-w-0 flex-1 flex-col bg-white">
            <Topbar onOpenMobileMenu={() => setMobileOpen(true)}/>
            <main className="relative flex-1 overflow-y-auto bg-[linear-gradient(135deg,#fff6f2_0%,#fff9f2_46%,#fdf5f7_100%)] scrollbar-thin">
              <div className="relative min-h-full w-full bg-[radial-gradient(ellipse_at_0%_0%,rgba(244,81,53,0.13),transparent_36%),radial-gradient(ellipse_at_100%_5%,rgba(255,190,151,0.2),transparent_34%),radial-gradient(ellipse_at_82%_100%,rgba(239,190,207,0.16),transparent_32%),linear-gradient(135deg,#fff6f2_0%,#fff9f2_46%,#fdf5f7_100%)] p-4 sm:p-7 xl:p-9">
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-40 [background-image:radial-gradient(#94a3b8_0.75px,transparent_0.75px)] [background-size:22px_22px]" />
                <div className="relative z-10 mx-auto w-full max-w-[1560px]">
                  <Outlet />
                </div>
              </div>
            </main>
          </div>
        </div>
      </div>
    </BreadcrumbProvider>);
}
