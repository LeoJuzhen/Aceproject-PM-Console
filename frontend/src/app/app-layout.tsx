import { Layout } from 'antd';
import { Outlet } from 'react-router-dom';
import { Sidebar } from '../components/sidebar';
import { Topbar } from '../components/topbar';

const { Sider, Header, Content } = Layout;

export function AppLayout() {
  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider width={220}>
        <Sidebar />
      </Sider>
      <Layout>
        <Header style={{ display: 'flex', alignItems: 'center' }}>
          <Topbar />
        </Header>
        <Content style={{ padding: 24 }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}
