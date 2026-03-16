import { useEffect } from 'react';
import { Button, Card, Col, Form, Input, Row, Skeleton, Space, Tag, message } from 'antd';
import { useProfileQuery, useUpdatePasswordMutation, useUpdateProfileMutation } from './profile-api';

type ProfileFormValues = {
  username: string;
  email: string;
  name: string;
};

type PasswordFormValues = {
  currentPassword: string;
  newPassword: string;
};

export function ProfilePage() {
  const [profileForm] = Form.useForm<ProfileFormValues>();
  const [passwordForm] = Form.useForm<PasswordFormValues>();
  const { data, isLoading } = useProfileQuery();
  const updateProfileMutation = useUpdateProfileMutation();
  const updatePasswordMutation = useUpdatePasswordMutation();

  useEffect(() => {
    if (data) {
      profileForm.setFieldsValue({
        username: data.username,
        email: data.email,
        name: data.name,
      });
    }
  }, [data, profileForm]);

  const handleProfileSubmit = async (values: ProfileFormValues) => {
    await updateProfileMutation.mutateAsync(values);
    message.success('个人资料已更新');
  };

  const handlePasswordSubmit = async (values: PasswordFormValues) => {
    await updatePasswordMutation.mutateAsync(values);
    passwordForm.resetFields();
    message.success('密码已更新');
  };

  if (isLoading) {
    return <Skeleton active />;
  }

  return (
    <Row gutter={[16, 16]}>
      <Col span={24}>
        <Card title="个人资料">
          <Space direction="vertical" size="small">
            <div>当前角色：<Tag color={data?.systemRole === 'SYSTEM_ADMIN' ? 'red' : 'blue'}>{data?.systemRole}</Tag></div>
            <div>当前状态：<Tag color={data?.isActive ? 'green' : 'default'}>{data?.isActive ? '启用' : '停用'}</Tag></div>
          </Space>
        </Card>
      </Col>
      <Col span={12}>
        <Card title="基本信息">
          <Form form={profileForm} layout="vertical" onFinish={handleProfileSubmit}>
            <Form.Item label="用户名" name="username" rules={[{ required: true, message: '请输入用户名' }]}>
              <Input />
            </Form.Item>
            <Form.Item label="邮箱" name="email" rules={[{ required: true, message: '请输入邮箱' }]}>
              <Input />
            </Form.Item>
            <Form.Item label="姓名" name="name" rules={[{ required: true, message: '请输入姓名' }]}>
              <Input />
            </Form.Item>
            <Button type="primary" htmlType="submit" loading={updateProfileMutation.isPending}>保存资料</Button>
          </Form>
        </Card>
      </Col>
      <Col span={12}>
        <Card title="修改密码">
          <Form form={passwordForm} layout="vertical" onFinish={handlePasswordSubmit}>
            <Form.Item label="当前密码" name="currentPassword" rules={[{ required: true, message: '请输入当前密码' }]}>
              <Input.Password />
            </Form.Item>
            <Form.Item label="新密码" name="newPassword" rules={[{ required: true, message: '请输入新密码' }]}>
              <Input.Password />
            </Form.Item>
            <Button type="primary" htmlType="submit" loading={updatePasswordMutation.isPending}>更新密码</Button>
          </Form>
        </Card>
      </Col>
    </Row>
  );
}
