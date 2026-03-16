# Gantt Timeline Alignment Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Rebuild the gantt host layout so the header timeline and each task row share the same timeline canvas origin and stay aligned while scrolling.

**Architecture:** Replace the current card-stacked row layout with a two-column structure: a fixed metadata column on the left and a dedicated timeline canvas on the right. The header uses the same column split, so the date axis and row grids are positioned from the same horizontal origin instead of relying on card padding and content flow.

**Tech Stack:** React 19, TypeScript, Ant Design, Vitest, Testing Library

---

### Task 1: Add a failing regression test for the shared timeline origin

**Files:**
- Modify: `frontend/src/features/gantt/gantt-host.spec.tsx`

**Step 1: Write the failing test**

Add a test that renders gantt mode and asserts:
- the header includes a fixed metadata spacer area
- each task row includes a matching metadata column
- the timeline axis is rendered inside a separate scrollable canvas region

**Step 2: Run test to verify it fails**

Run: `npm test -- src/features/gantt/gantt-host.spec.tsx`
Expected: FAIL because the current host does not expose the shared two-column structure.

### Task 2: Rebuild gantt host layout around a fixed info column and timeline canvas

**Files:**
- Modify: `frontend/src/features/gantt/gantt-host.tsx`

**Step 1: Write minimal implementation**

Refactor the gantt host so that:
- header and body both use the same left metadata column width
- each task row renders metadata controls on the left
- the right side contains only the day grid and task bar canvas
- scroll sync still happens between header and body

**Step 2: Run test to verify it passes**

Run: `npm test -- src/features/gantt/gantt-host.spec.tsx`
Expected: PASS

### Task 3: Run focused regression verification

**Files:**
- Test: `frontend/src/features/gantt/gantt-host.spec.tsx`
- Test: `frontend/src/features/gantt/gantt-timeline.spec.ts`

**Step 1: Run focused tests**

Run: `npm test -- src/features/gantt/gantt-host.spec.tsx src/features/gantt/gantt-timeline.spec.ts`
Expected: PASS
