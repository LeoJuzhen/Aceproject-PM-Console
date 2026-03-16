# Permission Point Model Design

**Date:** 2026-03-12  
**Status:** Approved  
**Scope:** User role enhancement and permission system upgrade

## 1. Goal

Add `PROJECT_MANAGER` as a system role and upgrade the application from ad hoc role checks to a permission-point model that supports both system-wide and project-scoped authorization.

## 2. Confirmed Decisions

### 2.1 Role model
- System roles:
  - `SYSTEM_ADMIN`
  - `PROJECT_MANAGER`
  - `EMPLOYEE`
- Project roles:
  - `PROJECT_ADMIN`
  - `PROJECT_MANAGER`
  - `PROJECT_MEMBER`
  - `READ_ONLY_MEMBER`

### 2.2 System-level `PROJECT_MANAGER` boundary
- Can view all users
- Can view, create, and update projects
- Can assign project members and project roles
- Cannot manage system-level roles
- Cannot manage system settings
- Cannot manage `SYSTEM_ADMIN` accounts

## 3. Permission Model

### 3.1 System permission points
- `users.read.all`
- `users.create`
- `users.update.basic`
- `users.toggle.active`
- `users.manage.system-role`
- `projects.read.all`
- `projects.create`
- `projects.update`
- `projects.members.assign`
- `projects.members.view.all-users`
- `settings.manage.system`

### 3.2 Project permission points
- `project.read`
- `project.update`
- `project.members.read`
- `project.members.manage`
- `project.plan.edit`
- `project.schedule.manage`
- `project.reports.read`
- `project.activity.read`

### 3.3 Mapping strategy
- System roles map to system permission points through a centralized resolver.
- Project roles map to project permission points through a centralized resolver.
- Controllers, services, routes, and UI actions consume permissions instead of hard-coding role names.

## 4. Backend Architecture

### 4.1 Shared authorization module
- Create a dedicated authorization layer for:
  - permission key types
  - system role to permission mapping
  - project role to permission mapping
  - reusable assertion helpers

### 4.2 Request-time authorization flow
1. Resolve the current user from `x-user-id`
2. Load the user's system role
3. Compute system permissions through the resolver
4. For project-scoped operations, load the user's project membership
5. Compute project permissions through the project-role resolver
6. Assert required permission before business logic runs

### 4.3 API response shape
- Login response and current-user response should include computed system permissions.
- User list responses should expose the new `PROJECT_MANAGER` system role.
- Project member APIs keep returning project role data, and the frontend computes allowed actions from the current user permission set plus project membership data.

## 5. Frontend Architecture

### 5.1 Session model
- Extend the auth store's `currentUser` payload with `systemPermissions`.
- Add centralized frontend permission helpers such as:
  - `hasSystemPermission`
  - `canManageProjectMembers`
  - `canManageUsers`

### 5.2 Route and navigation gating
- Hide or disable routes and sidebar items that the user cannot access.
- Protect page components so deep links do not expose unauthorized screens.
- Keep personal profile routes accessible to all authenticated users.

### 5.3 Feature-level gating
- User management page:
  - visible to users with `users.read.all`
  - create/edit/toggle controls only visible when matching permissions exist
  - system role editing hidden unless `users.manage.system-role` is granted
- Project member page:
  - visible to users with `project.members.read` or system-level member assignment permissions
  - add/change/remove controls require member-management permissions
  - user selector remains full-list capable when `projects.members.view.all-users` exists

## 6. Error Handling

- Backend returns `403 Forbidden` when a permission is missing.
- Backend returns `404 Not Found` only when the target resource truly does not exist.
- Frontend hides unavailable actions where possible and shows a clear denial message when a guarded request is rejected.
- Permission helper functions should default to deny when required context is missing.

## 7. Testing Strategy

### 7.1 Backend
- Unit tests for system role to permission mapping
- Unit tests for project role to permission mapping
- Service/controller tests for:
  - `SYSTEM_ADMIN` allowed system-role management
  - system-level `PROJECT_MANAGER` denied system-role management
  - system-level `PROJECT_MANAGER` allowed user listing
  - project member management allowed for the right actor and denied otherwise

### 7.2 Frontend
- Unit tests for permission helper functions
- Route tests to verify gated pages redirect or render denial states
- Component tests for users page and project members page action visibility

## 8. Non-Goals

- No custom per-user permission overrides
- No database-backed permission tables in this iteration
- No multi-project aggregated permission cache
- No full policy engine or ACL editor UI
