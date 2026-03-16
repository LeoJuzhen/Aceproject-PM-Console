import { useQuery } from '@tanstack/react-query';
import { apiClient, DEFAULT_PROJECT_ID } from '../../lib/api-client';
import { fallbackProjects, fallbackHealthReport } from '../../lib/fallback-data';

export type DashboardSummary = {
  activeProjects: number;
  overdueTasks: number;
  criticalRisks: number;
  overallHealth: number;
};

async function fetchDashboardSummary(): Promise<DashboardSummary> {
  try {
    const [projectsResponse, healthResponse] = await Promise.all([
      apiClient.get('/projects'),
      apiClient.get(`/projects/${DEFAULT_PROJECT_ID}/reports/health`),
    ]);

    const projects = projectsResponse.data as Array<{ archivedAt: string | null }>;
    const health = healthResponse.data as typeof fallbackHealthReport;

    return {
      activeProjects: projects.filter((project) => !project.archivedAt).length,
      overdueTasks: health.overdueTaskCount,
      criticalRisks: health.resourceOverloadCount + health.blockedTaskCount,
      overallHealth: Math.max(0, 100 - Math.round(health.overdueTaskRatio * 100)),
    };
  } catch {
    return {
      activeProjects: fallbackProjects.length,
      overdueTasks: fallbackHealthReport.overdueTaskCount,
      criticalRisks: fallbackHealthReport.resourceOverloadCount + fallbackHealthReport.blockedTaskCount,
      overallHealth: Math.max(0, 100 - Math.round(fallbackHealthReport.overdueTaskRatio * 100)),
    };
  }
}

export function useDashboardSummaryQuery() {
  return useQuery({
    queryKey: ['dashboard-summary'],
    queryFn: fetchDashboardSummary,
  });
}
