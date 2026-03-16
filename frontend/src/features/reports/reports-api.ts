import { useQuery } from '@tanstack/react-query';
import { apiClient, DEFAULT_PROJECT_ID } from '../../lib/api-client';
import { fallbackHealthReport } from '../../lib/fallback-data';

export type HealthReport = {
  projectId: string;
  overdueTaskRatio: number;
  overdueTaskCount: number;
  criticalPathDays: number;
  criticalPathTaskIds: string[];
  milestoneSlippageCount: number;
  resourceOverloadCount: number;
  blockedTaskCount: number;
  dependencyCount: number;
};

async function fetchHealthReport(projectId: string): Promise<HealthReport> {
  try {
    const response = await apiClient.get<HealthReport>(`/projects/${projectId}/reports/health`);
    return response.data;
  } catch {
    return fallbackHealthReport;
  }
}

export function useHealthReportQuery(projectId: string = DEFAULT_PROJECT_ID) {
  return useQuery({
    queryKey: ['health-report', projectId],
    queryFn: () => fetchHealthReport(projectId),
  });
}
