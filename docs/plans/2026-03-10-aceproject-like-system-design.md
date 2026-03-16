# AceProject-Like System Design

**Date:** 2026-03-10  
**Status:** Approved  
**Product Type:** Internal team collaboration web admin system with professional project management scheduling

## 1. Product Goal

Build a web-based internal project and task management system similar to AceProject, but oriented toward professional project management. The first release should support structured project execution, multi-level WBS planning, advanced Gantt interactions, project-scoped permissions, automatic or manual scheduling, and resource load visibility.

## 2. Confirmed Scope

### Business context
- Internal team collaboration
- Single-company deployment
- Desktop-first web admin console
- React frontend with independent backend

### Functional scope
- Project and task management
- Management-enhanced planning capabilities
- Project-level permission model
- Advanced Gantt interactions
- Professional PM scheduling features
- Team working calendar
- Full WBS hierarchy
- Switchable manual / automatic scheduling

### Out of scope for first release
- Multi-tenant organizations
- Customer billing / invoicing
- Contract or CRM workflows
- Rich document collaboration
- Mobile native app
- Full automatic resource leveling
- Chat / IM system

## 3. Users and Roles

### System roles
- **System Administrator**
  - Manages users, system defaults, and platform settings
- **Employee**
  - Can only access projects they are assigned to

### Project roles
- **Project Administrator**
  - Manages project members, project settings, scheduling mode, and calendar configuration
- **Project Manager**
  - Manages WBS, tasks, milestones, dependencies, and project schedule adjustments
- **Project Member**
  - Works on assigned tasks and updates permitted task information
- **Read-Only Member**
  - Can view project data but cannot modify it

## 4. Core Product Modules

### 4.1 Authentication and Access
- Login
- JWT-based session management
- System role validation
- Project-scoped permission validation

### 4.2 Project Management
- Create, update, archive projects
- Project overview dashboard
- Project schedule mode setting
- Progress, health, and milestone summary

### 4.3 WBS Task Management
- Multi-level task hierarchy
- Summary tasks, normal tasks, milestone nodes
- Expand / collapse hierarchy
- Reorder and re-parent tasks
- Task metadata editing

### 4.4 Milestones
- Milestone planning
- Milestone due date tracking
- Milestone completion state
- Milestone contribution to project tracking

### 4.5 Dependency Management
- Support dependency types: FS, SS, FF, SF
- Support lag / lead offsets
- Dependency validation
- Circular dependency prevention
- Visual dependency editing from Gantt

### 4.6 Advanced Gantt
- Drag task start / end dates
- Drag whole task blocks
- Create and edit dependency links visually
- Zoom time scale
- Collapse and expand WBS levels
- Highlight critical path
- Show scheduling conflicts and warnings

### 4.7 Resource Planning
- View workload by assignee and time period
- Surface overload and under-allocation
- Navigate from resource load view back to task details

### 4.8 Team Working Calendar
- Define working weekdays
- Define standard working hours per day
- Define shared holidays
- Use calendar rules in all scheduling calculations

### 4.9 Reporting and Activity
- Project progress summary
- Overdue task reporting
- Critical path delay indicators
- Resource overload indicators
- Activity logging for key project actions

## 5. Product Information Architecture

### Primary pages
- Login page
- Dashboard
- Project list
- Project detail
- WBS view
- Gantt view
- Resource view
- Milestone view
- Members page
- Team calendar page
- System settings page

### Project detail tabs
- Overview
- WBS
- Gantt
- Resources
- Milestones
- Members
- Reports
- Activity

## 6. Recommended Technical Architecture

### Frontend
- React
- Vite
- TypeScript
- Ant Design
- React Router
- TanStack Query
- Zustand

### Backend
- NestJS
- PostgreSQL
- Prisma ORM
- JWT authentication
- RBAC plus project scope guards
- BullMQ + Redis for asynchronous scheduling/recalculation jobs

### Testing
- Frontend unit/integration: Vitest
- Frontend E2E: Playwright
- Backend unit/integration: Jest

### Gantt strategy
Use a mature Gantt engine and wrap it with business-specific scheduling, WBS, permissions, and validation logic. This avoids rebuilding core timeline interactions from scratch while preserving control over business behavior.

## 7. Domain Model

### Primary entities
- `users`
- `projects`
- `project_members`
- `project_settings`
- `project_calendars`
- `calendar_holidays`
- `tasks`
- `task_assignees`
- `task_dependencies`
- `milestones`
- `task_activity_logs`
- `project_schedule_snapshots`

### Task structure requirements
- Support multi-level WBS hierarchy
- Support summary tasks
- Support milestone tasks or milestone entity association
- Support task duration, dates, progress, assignees, and dependency graph

### Suggested task fields
- `id`
- `project_id`
- `parent_task_id`
- `wbs_code`
- `name`
- `description`
- `type`
- `status`
- `priority`
- `start_date`
- `end_date`
- `duration_days`
- `progress_percent`
- `estimated_hours`
- `actual_hours` (reserved for later use)
- `is_manually_scheduled`
- `sort_order`
- `depth`
- `created_by`
- `updated_by`
- timestamps

## 8. Scheduling Engine Design

### Scheduling modes
- **Manual mode**
  - Users adjust dates directly
  - System validates and warns on conflicts
  - System does not automatically shift downstream tasks

- **Automatic mode**
  - Downstream tasks shift based on dependency rules
  - Non-working days and holidays are skipped
  - Summary task dates are recalculated from children
  - Critical path can be recalculated after schedule changes

### Mode switching
- Project-level setting
- Switching from manual to automatic triggers full schedule validation and recalculation
- Switching from automatic to manual preserves current plan but stops auto-propagation

### Scheduling rules
- Date calculations use team working calendar
- Dependency validation blocks circular references
- Lag / lead offsets affect calculated successor dates
- Tasks with incomplete predecessors cannot be marked complete if business rules require predecessor completion
- Summary tasks derive schedule from descendants

## 9. Resource Planning Rules

### First-release behavior
- Resource load is calculated from assigned tasks, task durations, calendar working time, and overlap windows
- Overloads are surfaced visually and in reports
- The system warns on overload but does not automatically rebalance assignments

### Metrics to support
- Allocation by day / week / month
- Assigned effort vs standard capacity
- Over-allocated periods
- Unassigned work indicators

## 10. Progress and Health Model

### Progress
- Leaf tasks contribute to progress calculations
- Parent task progress is aggregated from child tasks
- Milestones contribute to completion status but not necessarily duration
- Project progress is aggregated from top-level or leaf-node task weights

### Health indicators
- Overdue task ratio
- Critical path delays
- Milestone slippage
- Resource overload count
- Blocked tasks count

## 11. API Design Direction

Use REST APIs for the first release.

### Representative endpoints
- `POST /auth/login`
- `GET /projects`
- `POST /projects`
- `GET /projects/:projectId`
- `PATCH /projects/:projectId`
- `GET /projects/:projectId/wbs`
- `POST /projects/:projectId/tasks`
- `PATCH /tasks/:taskId`
- `PATCH /tasks/:taskId/dates`
- `POST /tasks/:taskId/dependencies`
- `DELETE /dependencies/:dependencyId`
- `POST /projects/:projectId/schedule/recalculate`
- `GET /projects/:projectId/gantt`
- `GET /projects/:projectId/resources/load`
- `GET /projects/:projectId/members`
- `PATCH /projects/:projectId/settings`

## 12. Frontend Module Breakdown

- `auth`
- `layout`
- `dashboard`
- `projects`
- `members`
- `wbs-tree`
- `gantt-board`
- `resource-planner`
- `calendar-settings`
- `reports`
- `shared-ui`

## 13. Backend Module Breakdown

- `auth`
- `users`
- `projects`
- `project-members`
- `project-settings`
- `project-calendars`
- `tasks`
- `wbs`
- `dependencies`
- `milestones`
- `gantt`
- `scheduling`
- `resources`
- `reports`
- `activity-logs`

## 14. Key Product Risks

- Advanced Gantt interactions introduce a large frontend integration surface
- Full WBS plus auto-scheduling increases domain complexity significantly
- Resource planning accuracy depends on strong date, calendar, and allocation rules
- Schedule correctness matters more than early visual polish

## 15. Recommended Delivery Strategy

### Phase 1
- Authentication
- Users and project membership
- Project CRUD
- Basic task CRUD

### Phase 2
- WBS hierarchy
- Milestones
- Dependencies

### Phase 3
- Gantt integration
- Drag/drop scheduling
- Manual schedule mode

### Phase 4
- Automatic scheduling engine
- Calendar-aware recalculation
- Critical path support

### Phase 5
- Resource load view
- Reporting
- Activity logs
- Hardening and UX refinement

## 16. Success Criteria for Release 1

- Teams can create and manage projects in a structured way
- Project managers can build a multi-level WBS and dependencies
- Users can interact with a Gantt chart to adjust schedules
- Projects can switch between manual and automatic scheduling
- Calendar rules affect schedule calculations correctly
- Resource overloads are visible to managers
- Project-level permissions isolate data and actions correctly
