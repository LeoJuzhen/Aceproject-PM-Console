# User Deletion Design

**Date:** 2026-03-13  
**Status:** Approved  
**Scope:** Add logical user deletion with system-administrator-only permission

## 1. Goal

Add a user deletion capability that is only available to `SYSTEM_ADMIN`, does not allow self-deletion, preserves historical records, removes project membership, and prevents deleted users from appearing in active user flows.

## 2. Confirmed Rules

- Only `SYSTEM_ADMIN` can delete users
- System administrators cannot delete themselves
- Deletion is logical, not physical
- Deleted users should disappear from the user management list
- Deleted users cannot log in
- Deleted users should be removed from project memberships
- Historical activity logs, comments, and similar records remain
- Historical records should resolve deleted actors as a placeholder such as `已删除用户` when user display data is requested later

## 3. Backend Design

### 3.1 User model
Extend the in-memory user model with a deletion marker:
- `deletedAt: string | null`

Behavior:
- active users have `deletedAt = null`
- deleted users have `deletedAt` set and `isActive = false`

### 3.2 Permission model
Add a new system permission point:
- `users.delete`

Mapping:
- `SYSTEM_ADMIN` gets `users.delete`
- `PROJECT_MANAGER` does not
- `EMPLOYEE` does not

### 3.3 Service behavior
`UsersService.deleteUser(actorUserId, userId)` should:
1. assert `users.delete`
2. reject `actorUserId === userId`
3. find the target user or raise `NotFoundException`
4. mark the target user as logically deleted
5. force the target to inactive
6. remove the target from all project memberships
7. return a sanitized deleted-user payload

### 3.4 Query behavior
- `listUsers()` returns only non-deleted users
- `findByIdentifier()` and `findById()` should not authenticate deleted users into active sessions
- `findPublicById()` should return a placeholder shape for deleted users instead of disappearing entirely, so historical references remain displayable

### 3.5 API surface
Add:
- `DELETE /users/:userId`

This endpoint should use the acting user from `x-user-id` like the rest of the user-management API.

## 4. Frontend Design

### 4.1 Visibility
Only system administrators should see delete controls in the users page.

### 4.2 Interaction
- add a delete action in the users table
- show a confirmation dialog before deletion
- hide delete action from non-admin roles
- deleted users disappear from the list after mutation invalidation

### 4.3 Constraints
- current user cannot delete themselves through the UI
- the UI should surface backend refusal if a forbidden delete is attempted anyway

## 5. Testing Strategy

### 5.1 Backend
Add focused tests for:
- `SYSTEM_ADMIN` can logically delete another user
- deleted users no longer appear in `listUsers()`
- deleted users cannot log in
- deleted users resolve as `已删除用户` in public lookups
- self-delete is rejected
- non-admin delete attempts are rejected
- project memberships are removed on deletion

### 5.2 Frontend
Add focused tests for:
- system administrators see a delete action
- non-admin roles do not see a delete action
- self rows do not expose delete action
- delete mutation invalidates and removes the user from the rendered list
