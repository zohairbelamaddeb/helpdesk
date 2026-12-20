import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';
import { RoleRoute } from './RoleRoute';
import { AppShell } from '@/components/layout/AppShell';
import { useAuth } from '@/context/AuthContext';
import { roleHomeFor } from '@/components/layout/nav-config';
import { LoadingPage } from '@/components/shared/LoadingBlock';
// Auth pages are small and needed immediately (first thing an
// unauthenticated visitor sees) -- loaded eagerly, not lazily.
import LoginPage from '@/pages/auth/LoginPage';
import RegisterOrganizationPage from '@/pages/auth/RegisterOrganizationPage';
import RegisterClientPage from '@/pages/auth/RegisterClientPage';
import ForgotPasswordPage from '@/pages/auth/ForgotPasswordPage';
import ResetPasswordPage from '@/pages/auth/ResetPasswordPage';
import AcceptInvitationPage from '@/pages/auth/AcceptInvitationPage';
import VerifyEmailPage from '@/pages/auth/VerifyEmailPage';
import NotFoundPage from '@/pages/shared/NotFoundPage';
import LandingPage from '@/pages/public/LandingPage';
// Everything behind the authenticated shell is route-level code-split:
// a Company Admin's bundle never has to download the Super Admin plan
// editor, and vice versa -- each role only pays for what it actually
// loads, and the initial bundle stays small.
const ProfilePage = lazy(() => import('@/pages/shared/ProfilePage'));
const TicketDetailPage = lazy(() => import('@/pages/shared/TicketDetailPage'));
const KnowledgeBaseArticlePage = lazy(() => import('@/pages/shared/KnowledgeBaseArticlePage'));
const SuperAdminDashboardPage = lazy(() => import('@/pages/super-admin/SuperAdminDashboardPage'));
const SuperAdminOrganizationsPage = lazy(() => import('@/pages/super-admin/SuperAdminOrganizationsPage'));
const SuperAdminUsersPage = lazy(() => import('@/pages/super-admin/SuperAdminUsersPage'));
const SuperAdminPlansPage = lazy(() => import('@/pages/super-admin/SuperAdminPlansPage'));
const AdminDashboardPage = lazy(() => import('@/pages/company-admin/AdminDashboardPage'));
const AdminTicketsPage = lazy(() => import('@/pages/company-admin/AdminTicketsPage'));
const AdminUsersPage = lazy(() => import('@/pages/company-admin/AdminUsersPage'));
const AdminDepartmentsPage = lazy(() => import('@/pages/company-admin/AdminDepartmentsPage'));
const AdminSlaPage = lazy(() => import('@/pages/company-admin/AdminSlaPage'));
const AdminAnalyticsPage = lazy(() => import('@/pages/company-admin/AdminAnalyticsPage'));
const AdminKnowledgeBasePage = lazy(() => import('@/pages/company-admin/AdminKnowledgeBasePage'));
const AdminFeedbackPage = lazy(() => import('@/pages/company-admin/AdminFeedbackPage'));
const AdminSettingsPage = lazy(() => import('@/pages/company-admin/AdminSettingsPage'));
const AgentDashboardPage = lazy(() => import('@/pages/support-agent/AgentDashboardPage'));
const AgentTicketsPage = lazy(() => import('@/pages/support-agent/AgentTicketsPage'));
const AIAssistantPage = lazy(() => import('@/pages/support-agent/AIAssistantPage'));
const AgentKnowledgeBasePage = lazy(() => import('@/pages/support-agent/AgentKnowledgeBasePage'));
const ClientDashboardPage = lazy(() => import('@/pages/client/ClientDashboardPage'));
const CreateTicketPage = lazy(() => import('@/pages/client/CreateTicketPage'));
const ClientTicketsPage = lazy(() => import('@/pages/client/ClientTicketsPage'));
const ClientKnowledgeBasePage = lazy(() => import('@/pages/client/ClientKnowledgeBasePage'));
const ClientPortalPage = lazy(() => import('@/pages/client/ClientPortalPage'));
/** Sends "/" to the correct role-based dashboard once the session is known. */
function RootRedirect() {
    const { user } = useAuth();
    if (!user)
        return null;
    return <Navigate to={roleHomeFor(user)} replace/>;
}
export function AppRouter() {
    return (<BrowserRouter>
      <Routes>
        {/* ---------- Public / auth routes ---------- */}
        <Route path="/" element={<LandingPage />}/>
        <Route path="/login" element={<LoginPage />}/>
        <Route path="/register" element={<RegisterOrganizationPage />}/>
        <Route path="/register-client" element={<RegisterClientPage />}/>
        <Route path="/portal/:organizationSlug" element={<Suspense fallback={<LoadingPage />}><ClientPortalPage /></Suspense>}/>
        <Route path="/forgot-password" element={<ForgotPasswordPage />}/>
        <Route path="/reset-password" element={<ResetPasswordPage />}/>
        <Route path="/invitations/:token/accept" element={<AcceptInvitationPage />}/>
        <Route path="/verify-email/:id/:hash" element={<VerifyEmailPage />}/>

        {/* ---------- Authenticated routes ---------- */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppShell />}>
            <Route path="*" element={<Suspense fallback={<LoadingPage />}>
                  <Routes>
                    <Route index element={<RootRedirect />}/>
                    <Route path="profile" element={<ProfilePage />}/>

                    {/* Super Admin */}
                    <Route element={<RoleRoute allow={['super_admin']}/>}>
                      <Route path="super-admin" element={<SuperAdminDashboardPage />}/>
                      <Route path="super-admin/organizations" element={<SuperAdminOrganizationsPage />}/>
                      <Route path="super-admin/users" element={<SuperAdminUsersPage />}/>
                      <Route path="super-admin/plans" element={<SuperAdminPlansPage />}/>
                    </Route>

                    {/* Company Admin */}
                    <Route element={<RoleRoute allow={['company_admin']}/>}>
                      <Route path="admin" element={<AdminDashboardPage />}/>
                      <Route path="admin/tickets" element={<AdminTicketsPage />}/>
                      <Route path="admin/tickets/:id" element={<TicketDetailPage />}/>
                      <Route path="admin/users" element={<AdminUsersPage />}/>
                      <Route path="admin/departments" element={<AdminDepartmentsPage />}/>
                      <Route path="admin/sla" element={<AdminSlaPage />}/>
                      <Route path="admin/analytics" element={<AdminAnalyticsPage />}/>
                      <Route path="admin/knowledge-base" element={<AdminKnowledgeBasePage />}/>
                      <Route path="admin/knowledge-base/:id" element={<KnowledgeBaseArticlePage />}/>
                      <Route path="admin/feedback" element={<AdminFeedbackPage />}/>
                      <Route path="admin/settings" element={<AdminSettingsPage />}/>
                    </Route>

                    {/* Support Agent */}
                    <Route element={<RoleRoute allow={['support_agent']}/>}>
                      <Route path="agent" element={<AgentDashboardPage />}/>
                      <Route path="agent/tickets" element={<AgentTicketsPage />}/>
                      <Route path="agent/tickets/:id" element={<TicketDetailPage />}/>
                      <Route path="agent/ai" element={<AIAssistantPage />}/>
                      <Route path="agent/knowledge-base" element={<AgentKnowledgeBasePage />}/>
                      <Route path="agent/knowledge-base/:id" element={<KnowledgeBaseArticlePage />}/>
                    </Route>

                    {/* Client */}
                    <Route element={<RoleRoute allow={['client']}/>}>
                      <Route path="client" element={<ClientDashboardPage />}/>
                      <Route path="client/tickets/new" element={<CreateTicketPage />}/>
                      <Route path="client/tickets" element={<ClientTicketsPage />}/>
                      <Route path="client/tickets/:id" element={<TicketDetailPage />}/>
                      <Route path="client/knowledge-base" element={<ClientKnowledgeBasePage />}/>
                      <Route path="client/knowledge-base/:id" element={<KnowledgeBaseArticlePage />}/>
                    </Route>

                    <Route path="*" element={<NotFoundPage />}/>
                  </Routes>
                </Suspense>}/>
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />}/>
      </Routes>
    </BrowserRouter>);
}
