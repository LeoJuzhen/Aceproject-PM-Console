import { useEffect } from 'react';
import { Button, Drawer, Form, Input, Select, Space } from 'antd';
import { SystemRole } from '../auth/permissions';
import { CreateUserPayload, UpdateUserPayload, UserRecord } from './users-api';

type UserFormValues = {
  username: string;
  email: string;
  name: string;
  password?: string;
  systemRole: SystemRole;
};

type UserFormDrawerProps = {
  open: boolean;
  onClose: () => void;
  loading?: boolean;
  user?: UserRecord | null;
  canManageSystemRoles?: boolean;
  onSubmit: (values: CreateUserPayload | UpdateUserPayload) => Promise<void> | void;
};

export function UserFormDrawer({
  open,
  onClose,
  loading,
  user,
  canManageSystemRoles = false,
  onSubmit,
}: UserFormDrawerProps) {
  const [form] = Form.useForm<UserFormValues>();

  useEffect(() => {
    if (user) {
      form.setFieldsValue({
        username: user.username,
        email: user.email,
        name: user.name,
        systemRole: user.systemRole,
      });
    } else {
      form.resetFields();
      form.setFieldsValue({ systemRole: 'EMPLOYEE' });
    }
  }, [form, user, open]);

  return (
    <Drawer title={user ? '编辑用户' : '新建用户'} open={open} onClose={onClose} width={420} destroyOnClose>
      <Form form={form} layout="vertical" onFinish={onSubmit}>
        <Form.Item label="用户名" name="username" rules={[{ required: true, message: '请输入用户名' }]}>
          <Input placeholder="如 leo" />
        </Form.Item>
        <Form.Item label="邮箱" name="email" rules={[{ required: true, message: '请输入邮箱' }]}>
          <Input placeholder="user@company.com" />
        </Form.Item>
        <Form.Item label="姓名" name="name" rules={[{ required: true, message: '请输入姓名' }]}>
          <Input placeholder="请输入姓名" />
        </Form.Item>
        {!user ? (
          <Form.Item label="初始密码" name="password" rules={[{ required: true, message: '请输入初始密码' }]}>
            <Input.Password placeholder="至少 8 位" />
          </Form.Item>
        ) : null}
        {canManageSystemRoles ? (
          <Form.Item label="系统角色" name="systemRole">
            <Select
              options={[
                { label: '系统管理员', value: 'SYSTEM_ADMIN' },
                { label: '项目经理', value: 'PROJECT_MANAGER' },
                { label: '普通员工', value: 'EMPLOYEE' },
              ]}
            />
          </Form.Item>
        ) : null}
        <Space>
          <Button type="primary" htmlType="submit" loading={loading}>保存</Button>
          <Button onClick={onClose}>取消</Button>
        </Space>
      </Form>
    </Drawer>
  );
}
