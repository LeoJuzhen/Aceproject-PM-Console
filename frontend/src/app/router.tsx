import { lazy, Suspense, type ReactElement } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { RouteLoading } from './route-loading';
import { canReadUsers, hasSystemPermission } from '../features/auth/permissions';
import { useAuthStore } from '../features/auth/use-auth-store';

const AppLayout = lazy(() => import('./app-layout').then((module) => ({ default: module.AppLayout })));
const LoginPage = lazy(() => import('../features/auth/login-page').then((module) => ({ default: module.LoginPage })));
const DashboardPage = lazy(() => import('../features/dashboard/dashboard-page').then((module) => ({ default: module.DashboardPage })));
const ProfilePage = lazy(() => import('../features/profile/profile-page').then((module) => ({ default: module.ProfilePage })));
const UsersPage = lazy(() => import('../features/users/users-page').then((module) => ({ default: module.UsersPage })));
const ProjectListPage = lazy(() => import('../features/projects/project-list-page').then((module) => ({ default: module.ProjectListPage })));
const ProjectDetailPage = lazy(() => import('../features/projects/project-detail-page').then((module) => ({ default: module.ProjectDetailPage })));
const ProjectMembersPage = lazy(() => import('../features/projects/project-members-page').then((module) => ({ default: module.ProjectMembersPage })));
const WbsPage = lazy(() => import('../features/wbs/wbs-page').then((module) => ({ default: module.WbsPage })));
const GanttPage = lazy(() => import('../features/gantt/gantt-page').then((module) => ({ default: module.GanttPage })));
const MilestonePage = lazy(() => import('../features/milestones/milestone-page').then((module) => ({ default: module.MilestonePage })));
const ResourcePage = lazy(() => import('../features/resources/resource-page').then((module) => ({ default: module.ResourcePage })));
const TeamCalendarPage = lazy(() => import('../features/calendar/team-calendar-page').then((module) => ({ default: module.TeamCalendarPage })));
const ProjectReportPage = lazy(() => import('../features/reports/project-report-page').then((module) => ({ default: module.ProjectReportPage })));
const ActivityPage = lazy(() => import('../features/activity/activity-page').then((module) => ({ default: module.ActivityPage })));
const ProjectSettingsPanel = lazy(() => import('../features/projects/project-settings-panel').then((module) => ({ default: module.ProjectSettingsPanel })));

function RequireSystemPermission({
  allowed,
  children,
}: {
  allowed: boolean;
  children: ReactElement;
}) {
  if (!allowed) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

function ProtectedRoutes() {
  const accessToken = useAuthStore((state) => state.accessToken);
  const currentUser = useAuthStore((state) => state.currentUser);

  if (!accessToken || !currentUser) {
    return <Navigate to="/login" replace />;
  }

  return (
    <Suspense fallback={<RouteLoading />}>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route
            path="/users"
            element={(
              <RequireSystemPermission allowed={canReadUsers(currentUser.systemPermissions)}>
                <UsersPage />
              </RequireSystemPermission>
            )}
          />
          <Route path="/projects" element={<ProjectListPage />} />
          <Route path="/projects/:projectId" element={<ProjectDetailPage />} />
          <Route path="/projects/:projectId/members" element={<ProjectMembersPage />} />
          <Route path="/wbs" element={<WbsPage />} />
          <Route path="/gantt" element={<GanttPage />} />
          <Route path="/milestones" element={<MilestonePage />} />
          <Route path="/resources" element={<ResourcePage />} />
          <Route path="/calendar" element={<TeamCalendarPage />} />
          <Route path="/reports" element={<ProjectReportPage />} />
          <Route path="/activity" element={<ActivityPage />} />
          <Route
            path="/settings"
            element={(
              <RequireSystemPermission allowed={hasSystemPermission(currentUser.systemPermissions, 'settings.manage.system')}>
                <ProjectSettingsPanel />
              </RequireSystemPermission>
            )}
          />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Route>
      </Routes>
    </Suspense>
  );
}

export function AppRouter() {
  const accessToken = useAuthStore((state) => state.accessToken);

  return accessToken ? (
    <ProtectedRoutes />
  ) : (
    <Suspense fallback={<RouteLoading />}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Suspense>
  );
}
