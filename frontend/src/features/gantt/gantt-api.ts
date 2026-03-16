import { useQuery } from '@tanstack/react-query';
import { apiClient, DEFAULT_PROJECT_ID } from '../../lib/api-client';
import { fallbackGantt } from '../../lib/fallback-data';
import { toGanttLink, toGanttTask } from './gantt-adapter';

export type GanttTask = {
  id: string;
  name: string;
  parentTaskId?: string | null;
  startDate: string | null;
  endDate: string | null;
  progressPercent: number;
  type: string;
  status: string;
  priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  description?: string;
};

export type GanttDependency = {
  id: string;
  predecessorTaskId: string;
  successorTaskId: string;
  type: string;
  lagDays: number;
};

export type GanttResponse = {
  tasks: GanttTask[];
  dependencies: GanttDependency[];
};

async function fetchGantt(projectId: string): Promise<GanttResponse> {
  try {
    const response = await apiClient.get<GanttResponse>(`/projects/${projectId}/gantt`);
    return response.data;
  } catch {
    return fallbackGantt;
  }
}

export function useGanttQuery(projectId: string = DEFAULT_PROJECT_ID) {
  return useQuery({
    queryKey: ['gantt', projectId],
    queryFn: () => fetchGantt(projectId),
    select: (data) => {
      const ganttTasks = data.tasks.map(toGanttTask);
      const ganttLinks = data.dependencies.map(toGanttLink);
      const ganttRows = data.tasks.map((task) => {
        const dependency = data.dependencies.find((item) => item.successorTaskId === task.id);
        return {
          key: task.id,
          name: task.name,
          startDate: task.startDate?.slice(0, 10) ?? '-',
          endDate: task.endDate?.slice(0, 10) ?? '-',
          dependency: dependency ? `${dependency.type}: ${dependency.predecessorTaskId}` : '无',
          critical: false,
        };
      });

      return {
        ...data,
        ganttRows,
        ganttData: {
          data: ganttTasks,
          links: ganttLinks,
        },
      };
    },
  });
}
