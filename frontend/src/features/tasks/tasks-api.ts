import { useMutation, useQueryClient } from '@tanstack/react-query';
import { DEFAULT_PROJECT_ID, apiClient } from '../../lib/api-client';
import { fallbackGantt, fallbackWbsTree } from '../../lib/fallback-data';
import { GanttResponse } from '../gantt/gantt-api';
import { WbsNode } from '../wbs/wbs-api';

export type TaskUpdatePayload = {
  name?: string;
  description?: string;
  status?: 'NOT_STARTED' | 'IN_PROGRESS' | 'BLOCKED' | 'COMPLETED';
  priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  progressPercent?: number;
};

export type TaskDatesPayload = {
  startDate?: string;
  endDate?: string;
};

export type CreateTaskPayload = {
  name: string;
  parentTaskId?: string;
  description?: string;
  type?: 'SUMMARY' | 'STANDARD' | 'MILESTONE';
  priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  durationDays?: number;
};

function toIsoDate(date?: string) {
  return date ? `${date}T00:00:00.000Z` : undefined;
}

function patchTaskInTree(nodes: WbsNode[], taskId: string, patch: Partial<WbsNode>): WbsNode[] {
  return nodes.map((node) => ({
    ...node,
    ...(node.id === taskId ? patch : {}),
    children: patchTaskInTree(node.children ?? [], taskId, patch),
  }));
}

function appendTaskToTree(nodes: WbsNode[], task: WbsNode, parentTaskId?: string): WbsNode[] {
  if (!parentTaskId) {
    return [...nodes, task];
  }

  return nodes.map((node) => {
    if (node.id === parentTaskId) {
      return {
        ...node,
        children: [...(node.children ?? []), task],
      };
    }

    return {
      ...node,
      children: appendTaskToTree(node.children ?? [], task, parentTaskId),
    };
  });
}

export function useUpdateTaskMutation(projectId: string = DEFAULT_PROJECT_ID) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ taskId, payload }: { taskId: string; payload: TaskUpdatePayload }) => {
      try {
        const response = await apiClient.patch(`/tasks/${taskId}`, payload);
        return response.data;
      } catch {
        return { id: taskId, ...payload };
      }
    },
    onSuccess: (data, variables) => {
      queryClient.setQueryData(['wbs', projectId], (current: WbsNode[] | undefined) =>
        patchTaskInTree(current ?? fallbackWbsTree, variables.taskId, data),
      );
      queryClient.setQueryData(['gantt', projectId], (current: GanttResponse | undefined) => {
        const source = current ?? fallbackGantt;
        return {
          ...source,
          tasks: source.tasks.map((task) =>
            task.id === variables.taskId ? { ...task, ...data } : task,
          ),
        };
      });
      queryClient.invalidateQueries({ queryKey: ['health-report', projectId] });
    },
  });
}

export function useUpdateTaskDatesMutation(projectId: string = DEFAULT_PROJECT_ID) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ taskId, payload }: { taskId: string; payload: TaskDatesPayload }) => {
      const requestPayload = {
        startDate: toIsoDate(payload.startDate),
        endDate: toIsoDate(payload.endDate),
      };

      try {
        const response = await apiClient.patch(`/tasks/${taskId}/dates`, requestPayload);
        return response.data.task ?? { id: taskId, ...requestPayload };
      } catch {
        return { id: taskId, ...requestPayload };
      }
    },
    onSuccess: (data, variables) => {
      queryClient.setQueryData(['wbs', projectId], (current: WbsNode[] | undefined) =>
        patchTaskInTree(current ?? fallbackWbsTree, variables.taskId, data),
      );
      queryClient.setQueryData(['gantt', projectId], (current: GanttResponse | undefined) => {
        const source = current ?? fallbackGantt;
        return {
          ...source,
          tasks: source.tasks.map((task) =>
            task.id === variables.taskId ? { ...task, ...data } : task,
          ),
        };
      });
      queryClient.invalidateQueries({ queryKey: ['gantt', projectId] });
      queryClient.invalidateQueries({ queryKey: ['wbs', projectId] });
      queryClient.invalidateQueries({ queryKey: ['health-report', projectId] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-summary'] });
    },
  });
}

export function useCreateTaskMutation(projectId: string = DEFAULT_PROJECT_ID) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CreateTaskPayload) => {
      try {
        const response = await apiClient.post(`/projects/${projectId}/tasks`, payload);
        return response.data;
      } catch {
        return {
          id: `task_local_${Date.now()}`,
          projectId,
          parentTaskId: payload.parentTaskId ?? null,
          milestoneId: null,
          wbsCode: null,
          name: payload.name,
          description: payload.description,
          type: payload.type ?? 'STANDARD',
          status: 'NOT_STARTED',
          priority: payload.priority ?? 'MEDIUM',
          startDate: null,
          endDate: null,
          durationDays: payload.durationDays ?? null,
          progressPercent: 0,
          estimatedHours: null,
          actualHours: null,
          isManuallyScheduled: false,
          sortOrder: 0,
          depth: payload.parentTaskId ? 1 : 0,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          children: [],
        };
      }
    },
    onSuccess: (data, payload) => {
      const node: WbsNode = {
        ...data,
        children: data.children ?? [],
      };

      queryClient.setQueryData(['wbs', projectId], (current: WbsNode[] | undefined) =>
        appendTaskToTree(current ?? fallbackWbsTree, node, payload.parentTaskId),
      );
      queryClient.invalidateQueries({ queryKey: ['gantt', projectId] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-summary'] });
    },
  });
}
