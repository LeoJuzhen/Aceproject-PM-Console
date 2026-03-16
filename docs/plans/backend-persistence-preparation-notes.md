# Backend Persistence Preparation Notes

## Current state

The backend no longer keeps core in-memory arrays directly inside every service.

A repository layer now sits between domain services and storage for these areas:

- tasks
- dependencies
- milestones
- activity logs

## Driver selection

The active persistence driver is controlled by `PERSISTENCE_DRIVER`:

- `in-memory` (default)
- `prisma`

## Important runtime behavior

`DatabaseModule` is now imported only when Prisma persistence is enabled.
This means:

- `in-memory` mode no longer instantiates `PrismaService`
- demo mode can start without `prisma generate`
- Prisma startup requirements apply only in `prisma` mode

## Seed support

A Prisma seed script is now available at:

- `backend/prisma/seed.ts`

Run it with:

- `npm run prisma:seed`

The seed inserts:

- users
- project
- project members
- project settings
- project calendar and holidays
- milestones
- tasks
- dependencies
- activity logs

## Repository/provider structure

### Repository contracts

- `backend/src/persistence/task.repository.ts`
- `backend/src/persistence/dependency.repository.ts`
- `backend/src/persistence/milestone.repository.ts`
- `backend/src/persistence/activity-log.repository.ts`

### In-memory implementations

- `backend/src/persistence/in-memory-task.repository.ts`
- `backend/src/persistence/in-memory-dependency.repository.ts`
- `backend/src/persistence/in-memory-milestone.repository.ts`
- `backend/src/persistence/in-memory-activity-log.repository.ts`

### Prisma implementations

- `backend/src/persistence/prisma-task.repository.ts`
- `backend/src/persistence/prisma-dependency.repository.ts`
- `backend/src/persistence/prisma-milestone.repository.ts`
- `backend/src/persistence/prisma-activity-log.repository.ts`

## Recommended Prisma activation sequence

1. Set `DATABASE_URL`
2. Run `npm run prisma:generate`
3. Run `npm run prisma:migrate`
4. Run `npm run prisma:seed`
5. Set `PERSISTENCE_DRIVER=prisma`
6. Start backend and verify core flows

## Current limitation

This environment still cannot provide a permanent long-running app session for you, but the Prisma path is now seeded and structurally ready for local use.
