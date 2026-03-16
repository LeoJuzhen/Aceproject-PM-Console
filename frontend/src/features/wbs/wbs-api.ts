import { useQuery } from '@tanstack/react-query';
import { apiClient, DEFAULT_PROJECT_ID } from '../../lib/api-client';
import { fallbackWbsTree } from '../../lib/fallback-data';

export type WbsNode = {
  id: string;
  parentTaskId: string | null;
  wbsCode: string | null;
  name: string;
  type: string;
  status: string;
  priority: string;
  progressPercent: number;
  children: WbsNode[];
};

async function fetchWbs(projectId: string): Promise<WbsNode[]> {
  try {
    const response = await apiClient.get<WbsNode[]>(`/projects/${projectId}/wbs`);
    return response.data;
  } catch {
    return fallbackWbsTree;
  }
}

export function flattenWbs(nodes: WbsNode[]): Array<WbsNode & { key: string; wbs: string; owner: string }> {
  return nodes.flatMap((node, index) => {
    const wbs = node.wbsCode ?? `${index + 1}`;
    const current = { ...node, key: node.id, wbs, owner: node.type === 'SUMMARY' ? '项目经理' : '未分配' };
    return [current, ...flattenWbs(node.children ?? [])];
  });
}

export function useWbsQuery(projectId: string = DEFAULT_PROJECT_ID) {
  return useQuery({
    queryKey: ['wbs', projectId],
    queryFn: () => fetchWbs(projectId),
  });
}
