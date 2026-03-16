import { useEffect } from 'react';
import { Button, Drawer, Form, Input, InputNumber, Select, Space, Tag, Typography } from 'antd';
import { TaskCommentsPanel } from '../comments/task-comments-panel';

type TaskEditorValues = {
  name: string;
  status: 'NOT_STARTED' | 'IN_PROGRESS' | 'BLOCKED' | 'COMPLETED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  progressPercent: number;
  startDate?: string;
  endDate?: string;
};

type TaskEditorDrawerProps = {
  open: boolean;
  onClose: () => void;
  loading?: boolean;
  task?: {
    id: string;
    projectId?: string;
    name: string;
    status: string;
    priority?: string;
    progressPercent: number;
    startDate: string | null;
    endDate: string | null;
  } | null;
  isCriticalTask?: boolean;
  dependencySummary?: string[];
  onSave: (values: TaskEditorValues) => Promise<void> | void;
};

export function TaskEditorDrawer({ open, onClose, loading, task, isCriticalTask, dependencySummary = [], onSave }: TaskEditorDrawerProps) {
  const [form] = Form.useForm<TaskEditorValues>();

  useEffect(() => {
    if (task && open) {
      form.setFieldsValue({
        name: task.name,
        status: (task.status as TaskEditorValues['status']) ?? 'NOT_STARTED',
        priority: (task.priority as TaskEditorValues['priority']) ?? 'MEDIUM',
        progressPercent: task.progressPercent,
        startDate: task.startDate?.slice(0, 10),
        endDate: task.endDate?.slice(0, 10),
      });
    } else if (!open) {
      form.resetFields();
    }
  }, [form, open, task]);

  return (
    <Drawer title="编辑任务" open={open} onClose={onClose} width={520} destroyOnClose>
      {isCriticalTask ? <Tag color="red" style={{ marginBottom: 12 }}>关键路径任务</Tag> : null}
      {dependencySummary.length > 0 ? (
        <div style={{ marginBottom: 16 }}>
          <Typography.Text strong>依赖摘要</Typography.Text>
          <ul style={{ marginTop: 8, paddingLeft: 20 }}>
            {dependencySummary.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      ) : null}
      <Form form={form} layout="vertical" onFinish={onSave}>
        <Form.Item label="任务名称" name="name" rules={[{ required: true, message: '请输入任务名称' }]}>
          <Input placeholder="请输入任务名称" />
        </Form.Item>
        <Form.Item label="状态" name="status">
          <Select options={[{ label: '未开始', value: 'NOT_STARTED' }, { label: '进行中', value: 'IN_PROGRESS' }, { label: '阻塞', value: 'BLOCKED' }, { label: '已完成', value: 'COMPLETED' }]} />
        </Form.Item>
        <Form.Item label="优先级" name="priority">
          <Select options={[{ label: '低', value: 'LOW' }, { label: '中', value: 'MEDIUM' }, { label: '高', value: 'HIGH' }, { label: '紧急', value: 'CRITICAL' }]} />
        </Form.Item>
        <Form.Item label="完成度" name="progressPercent">
          <InputNumber min={0} max={100} style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item label="开始日期" name="startDate">
          <Input type="date" />
        </Form.Item>
        <Form.Item label="结束日期" name="endDate">
          <Input type="date" />
        </Form.Item>
        <Space style={{ marginBottom: 16 }}>
          <Button type="primary" htmlType="submit" loading={loading}>保存</Button>
          <Button onClick={onClose}>取消</Button>
        </Space>
      </Form>
      <TaskCommentsPanel taskId={task?.id} projectId={task?.projectId} />
    </Drawer>
  );
}
