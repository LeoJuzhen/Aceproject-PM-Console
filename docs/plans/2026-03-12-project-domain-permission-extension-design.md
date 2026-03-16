# Project Domain Permission Extension Design

**Date:** 2026-03-12  
**Status:** Approved  
**Scope:** Extend permission-point enforcement from user management into the full project domain

## 1. Goal

Apply the permission-point model to project list, project detail, WBS, Gantt, and project settings so that system-level roles and project-level roles both affect visibility and editability in a consistent way.

## 2. Confirmed Access Rules

### 2.1 System-level roles
- `SYSTEM_ADMIN`
  - Can view all projects
  - Can access all project detail and execution pages
  - Can edit all project-domain features
- `PROJECT_MANAGER`
  - Can view all projects
  - Can access all project detail and execution pages
  - Can edit project-domain features across projects
  - Cannot manage system settings or system roles
- `EMPLOYEE`
  - Can only see projects they belong to
  - Cannot access project pages for projects they do not belong to

### 2.2 Project-level roles
- `PROJECT_ADMIN`
  - Full project management including settings and members
- `PROJECT_MANAGER`
  - Can manage WBS and Gantt execution work
  - Can access project details and members
  - Can read project settings but not update them unless system-level permissions allow it
- `PROJECT_MEMBER`
  - Can access project details, WBS, and Gantt in read-only mode
- `READ_ONLY_MEMBER`
  - Can access project details, WBS, and Gantt in read-only mode
  - Cannot update settings or planning data

## 3. Permission Points

### 3.1 System permission points
Existing system permission points continue to apply, with these being authoritative for project-domain overrides:
- `projects.read.all`
- `projects.create`
- `projects.update`
- `projects.members.assign`
- `projects.members.view.all-users`

### 3.2 Project-domain permission points
Add these project-domain permission points:
- `projects.read.assigned`
- `project.read`
- `project.wbs.read`
- `project.wbs.edit`
- `project.gantt.read`
- `project.gantt.edit`
- `project.settings.read`
- `project.settings.update`

## 4. Authorization Model

### 4.1 Project access gate
Project access is resolved in two steps:
1. Determine whether the actor may access the project at all
2. Determine which actions are allowed inside that project

Access rules:
- `SYSTEM_ADMIN` and system-level `PROJECT_MANAGER` bypass project membership requirements
- `EMPLOYEE` must be a member of the project to access it

### 4.2 Project action resolution
Project action permissions are resolved by combining:
- system-level project-domain overrides for `SYSTEM_ADMIN` and system-level `PROJECT_MANAGER`
- project-role-derived permissions for project members

This keeps project membership relevant for employees while still honoring system-level operational authority.

## 5. Backend Changes

### 5.1 Replace membership-only project scope checks
The existing `ProjectScopeGuard` only knows about `SYSTEM_ADMIN` and membership. It should be replaced or expanded so it can:
- allow system-level `PROJECT_MANAGER`
- distinguish project access from project action permissions
- be reused by project detail, WBS, Gantt, and settings endpoints

### 5.2 Projects module
- `GET /projects`
  - return all active projects for `SYSTEM_ADMIN` and system-level `PROJECT_MANAGER`
  - return assigned projects only for `EMPLOYEE`
- `GET /projects/:projectId`
  - require project access
- `PATCH /projects/:projectId`
  - require project update permission
- `POST /projects`
  - keep create restricted to system-level project creation permissions

### 5.3 WBS module
- `GET /projects/:projectId/wbs`
  - require `project.wbs.read`
- `POST /projects/:projectId/wbs`
  - require `project.wbs.edit`

### 5.4 Gantt module
- `GET /projects/:projectId/gantt`
  - require `project.gantt.read`
- `PATCH /tasks/:taskId/dates`
  - require `project.gantt.edit` after resolving the task's project
- dependency creation and task editing flows should use the same project edit permission boundary

### 5.5 Project settings module
- `GET /projects/:projectId/settings`
  - require `project.settings.read`
- `PATCH /projects/:projectId/settings`
  - require `project.settings.update`

## 6. Frontend Changes

### 6.1 Visibility and navigation
- Project list consumes backend-filtered project results
- Project detail pages show only actions allowed by permission helpers
- WBS, Gantt, and settings pages stay accessible in read-only mode when the actor has read permission but lacks edit permission

### 6.2 Read-only behavior
- Project detail: hide member-management entry when not allowed
- WBS: hide create/edit actions when `project.wbs.edit` is absent
- Gantt: disable task editing, date dragging, and dependency creation when `project.gantt.edit` is absent
- Project settings: render values but disable form submission without `project.settings.update`

### 6.3 Permission computation on the frontend
Frontend helpers should resolve project-domain capabilities from:
- current user's `systemPermissions`
- current membership role when available

The frontend should not invent access beyond what backend endpoints enforce.

## 7. Error Handling

- Unauthorized project access returns `403 Forbidden`
- Project pages should render explicit denied or not-found states instead of silently falling back to seed data when the backend rejects access
- Read-only states should remove or disable controls instead of allowing failing writes

## 8. Testing Strategy

### 8.1 Backend
Add focused tests for:
- project list visibility by system role and membership
- project detail access for all three system-level cases
- WBS read vs edit permissions
- Gantt read vs edit permissions
- project settings read vs update permissions

### 8.2 Frontend
Add focused tests for:
- project list visibility differences between employee and project manager sessions
- project detail action visibility
- WBS read-only mode for non-edit members
- Gantt edit controls hidden or disabled in read-only mode
- project settings save button hidden or disabled in read-only mode
