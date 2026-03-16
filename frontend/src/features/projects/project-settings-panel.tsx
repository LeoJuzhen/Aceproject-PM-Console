import { useEffect } from 'react';
import { Button, Card, Empty, Form, Select, Space, Switch, Typography, message } from 'antd';
import { DEFAULT_PROJECT_ID } from '../../lib/api-client';
import { canEditProjectSettings, canReadProjectSettings } from '../auth/permissions';
import { useAuthStore } from '../auth/use-auth-store';
import { useProjectMembersQuery } from './project-members-api';
import { useProjectSettingsQuery, useUpdateProjectSettingsMutation } from './project-settings-api';

type SettingsFormValues = {
  scheduleMode: 'MANUAL' | 'AUTOMATIC';
  criticalPathEnabled: boolean;
};

export function ProjectSettingsPanel() {
  const currentUser = useAuthStore((state) => state.currentUser);
  const [form] = Form.useForm<SettingsFormValues>();
  const { data, isLoading } = useProjectSettingsQuery();
  const { data: members = [] } = useProjectMembersQuery(DEFAULT_PROJECT_ID);
  const updateMutation = useUpdateProjectSettingsMutation();
  const currentMembership = members.find((member) => member.userId === currentUser?.id);
  const allowRead = canReadProjectSettings(currentUser?.systemPermissions, currentMembership?.role);
  const allowUpdate = canEditProjectSettings(currentUser?.systemPermissions, currentMembership?.role);

  useEffect(() => {
    if (data) {
      form.setFieldsValue({
        scheduleMode: data.scheduleMode,
        criticalPathEnabled: data.criticalPathEnabled,
      });
    }
  }, [data, form]);

  const handleSubmit = async (values: SettingsFormValues) => {
    if (!allowUpdate) {
      return;
    }

    await updateMutation.mutateAsync(values);
    message.success('项目设置已更新');
  };

  if (!allowRead) {
    return <Empty description="无权访问项目设置" />;
  }

  return (
    <Card title="项目排程设置" loading={isLoading}>
      <Form form={form} layout="vertical" onFinish={handleSubmit}>
        <Form.Item label="排程模式" name="scheduleMode">
          <Select disabled={!allowUpdate} options={[{ label: '手动排程', value: 'MANUAL' }, { label: '自动排程', value: 'AUTOMATIC' }]} />
        </Form.Item>
        <Form.Item label="关键路径计算" name="criticalPathEnabled" valuePropName="checked">
          <Switch disabled={!allowUpdate} />
        </Form.Item>
        <Typography.Text type="secondary">
          切换到自动排程时，系统会按依赖关系和团队工作日历重新计算计划。
        </Typography.Text>
        {allowUpdate ? (
          <Space style={{ marginTop: 16 }}>
            <Button type="primary" htmlType="submit" loading={updateMutation.isPending}>保存设置</Button>
          </Space>
        ) : null}
      </Form>
    </Card>
  );
}
