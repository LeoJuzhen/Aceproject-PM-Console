import { useState } from 'react';
import { Button, Empty, Segmented, Skeleton, Space, Switch, Typography, message } from 'antd';
import { DEFAULT_PROJECT_ID } from '../../lib/api-client';
import { canEditGantt, canReadGantt } from '../auth/permissions';
import { useAuthStore } from '../auth/use-auth-store';
import { useProjectMembersQuery } from '../projects/project-members-api';
import { useProjectCalendarQuery } from '../calendar/calendar-api';
import { useHealthReportQuery } from '../reports/reports-api';
import { useCreateTaskMutation, useUpdateTaskDatesMutation, useUpdateTaskMutation } from '../tasks/tasks-api';
import { GanttZoomLevel } from './gantt-drag';
import { useGanttQuery } from './gantt-api';
import { DhtmlxGanttWorkspace } from './dhtmlx-gantt-workspace';
import { useCreateDependencyMutation, useDeleteDependencyMutation, useUpdateDependencyMutation } from './dependencies-api';

export function GanttPage() {
  const currentUser = useAuthStore((state) => state.currentUser);
  const [zoomLevel, setZoomLevel] = useState<GanttZoomLevel>('day');
  const [showCriticalPath, setShowCriticalPath] = useState(true);
  const { data, isLoading } = useGanttQuery();
  const { data: members = [] } = useProjectMembersQuery(DEFAULT_PROJECT_ID);
  useProjectCalendarQuery();
  const { data: healthReport } = useHealthReportQuery();
  const updateTaskMutation = useUpdateTaskMutation();
  const updateTaskDatesMutation = useUpdateTaskDatesMutation();
  const createTaskMutation = useCreateTaskMutation();
  const createDependencyMutation = useCreateDependencyMutation();
  const updateDependencyMutation = useUpdateDependencyMutation();
  const deleteDependencyMutation = useDeleteDependencyMutation();
  const currentMembership = members.find((member) => member.userId === currentUser?.id);
  const allowRead = canReadGantt(currentUser?.systemPermissions, currentMembership?.role);
  const allowEdit = canEditGantt(currentUser?.systemPermissions, currentMembership?.role);

  if (isLoading) {
    return <Skeleton active />;
  }

  if (!allowRead) {
    return <Empty description="无权访问甘特图" />;
  }

  const handleCreateTask = async (payload: Parameters<typeof createTaskMutation.mutateAsync>[0]) => {
    const createdTask = await createTaskMutation.mutateAsync(payload);
    message.success('任务已创建');
    return { id: createdTask.id };
  };

  const handleUpdateTask = async (taskId: string, payload: Parameters<typeof updateTaskMutation.mutateAsync>[0]['payload']) => {
    await updateTaskMutation.mutateAsync({ taskId, payload });
    message.success('任务已更新');
  };

  const handleUpdateTaskDates = async (taskId: string, payload: Parameters<typeof updateTaskDatesMutation.mutateAsync>[0]['payload']) => {
    await updateTaskDatesMutation.mutateAsync({ taskId, payload });
    message.success('任务日期已更新');
  };

  const handleCreateDependency = async (payload: Parameters<typeof createDependencyMutation.mutateAsync>[0]) => {
    const createdDependency = await createDependencyMutation.mutateAsync(payload);
    message.success('依赖关系已创建');
    return createdDependency;
  };

  const handleUpdateDependency = async (dependencyId: string, payload: Parameters<typeof updateDependencyMutation.mutateAsync>[0]['payload']) => {
    await updateDependencyMutation.mutateAsync({ dependencyId, payload });
    message.success('依赖关系已更新');
  };

  const handleDeleteDependency = async (dependencyId: string) => {
    await deleteDependencyMutation.mutateAsync(dependencyId);
    message.success('依赖关系已删除');
  };

  return (
    <Space direction="vertical" size="large" style={{ width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
        <Typography.Title level={3} style={{ margin: 0 }}>甘特图</Typography.Title>
        <Space wrap>
          <Segmented
            value={zoomLevel}
            onChange={(value) => setZoomLevel(value as GanttZoomLevel)}
            options={[
              { label: '日视图', value: 'day' },
              { label: '周视图', value: 'week' },
            ]}
          />
          <Space align="center">
            <Typography.Text>关键路径</Typography.Text>
            <Switch checked={showCriticalPath} onChange={setShowCriticalPath} />
          </Space>
          {!allowEdit ? <Button disabled>只读模式</Button> : null}
        </Space>
      </div>

      <DhtmlxGanttWorkspace
        tasks={data?.tasks ?? []}
        dependencies={data?.dependencies ?? []}
        zoomLevel={zoomLevel}
        showCriticalPath={showCriticalPath}
        criticalTaskIds={[...(healthReport?.criticalPathTaskIds ?? [])]}
        readOnly={!allowEdit}
        onCreateTask={handleCreateTask}
        onUpdateTask={handleUpdateTask}
        onUpdateTaskDates={handleUpdateTaskDates}
        onCreateDependency={handleCreateDependency}
        onUpdateDependency={handleUpdateDependency}
        onDeleteDependency={handleDeleteDependency}
      />
    </Space>
  );
}
