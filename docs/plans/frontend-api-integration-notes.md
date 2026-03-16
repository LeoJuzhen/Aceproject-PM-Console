# Frontend API Integration Notes

## Current state

The frontend now uses a shared API client and TanStack Query hooks for:

- project list and project detail
- dashboard summary
- WBS tree and WBS task creation
- gantt data and task editing
- milestone list and creation
- dependency list, creation, and deletion
- project health report
- project settings
- team calendar
- resource load
- activity logs

## Fallback behavior

When the backend is unavailable, the frontend falls back to local sample data from:

- `frontend/src/lib/fallback-data.ts`

This allows the admin UI to remain explorable before the runtime environment is installed.

## Real Gantt integration preparation

The Gantt feature is now split into:

- `gantt-api.ts`: fetch and normalize gantt data
- `gantt-adapter.ts`: map backend data to gantt-friendly structures
- `gantt-engine.ts`: define engine-neutral data and interaction contracts
- `gantt-host.tsx`: single render boundary for swapping placeholder UI with a real gantt library

The current `gantt` render mode is a host placeholder with lightweight interactions:

- task selection
- task edit open
- date shift events (`提前 1 天` / `延后 1 天`)

This means a future library integration only needs to:

1. keep producing `GanttDataSet`
2. map library callbacks back into `GanttDateChangeEvent` / `GanttEditEvent` / `GanttSelectionEvent`
3. replace the host placeholder rendering branch

## Connected pages

- `WBS` reads `/projects/:projectId/wbs` and creates tasks through `/projects/:projectId/tasks`
- `Settings` reads/writes `/projects/:projectId/settings`
- `Calendar` reads/writes `/projects/:projectId/calendar`
- `Gantt` edits task base fields through `/tasks/:taskId` and dates through `/tasks/:taskId/dates`
- `Milestones` reads/creates through `/projects/:projectId/milestones`
- `Dependencies` read/create/delete through `/projects/:projectId/dependencies` and `/dependencies/:dependencyId`

## Backend seeding

The backend now includes starter in-memory data for:

- tasks
- dependencies
- milestones
- activity logs

This makes the API more useful immediately when the backend runtime becomes available.

## Next integration targets

- replace the `GanttHost` placeholder with a real gantt library component
- connect drag scheduling edits to optimistic date mutations
- connect milestone completion and edit actions
- replace in-memory stores with Prisma persistence once runtime and DB are available
