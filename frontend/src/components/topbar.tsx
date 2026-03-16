import { Avatar, Button, Flex, Space, Typography } from 'antd';
import { useAuthStore } from '../features/auth/use-auth-store';

export function Topbar() {
  const currentUser = useAuthStore((state) => state.currentUser);
  const clearSession = useAuthStore((state) => state.clearSession);

  return (
    <Flex justify="space-between" align="center" style={{ width: '100%' }}>
      <Typography.Title level={4} style={{ color: '#fff', margin: 0 }}>
        AceProject-Like PM Console
      </Typography.Title>
      <Space>
        <Avatar>{currentUser?.name?.slice(0, 1) ?? 'U'}</Avatar>
        <Typography.Text style={{ color: '#fff' }}>{currentUser?.name ?? '访客'}</Typography.Text>
        <Button onClick={clearSession}>退出</Button>
      </Space>
    </Flex>
  );
}
