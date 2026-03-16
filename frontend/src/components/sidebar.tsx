import { BarChartOutlined, CalendarOutlined, DashboardOutlined, FlagOutlined, FundOutlined, ProjectOutlined, ScheduleOutlined, SettingOutlined, TeamOutlined, UnorderedListOutlined, UserOutlined } from '@ant-design/icons';
import { Menu } from 'antd';
import { Link, useLocation } from 'react-router-dom';
import { canReadUsers, hasSystemPermission } from '../features/auth/permissions';
import { useAuthStore } from '../features/auth/use-auth-store';

export function Sidebar() {
  const location = useLocation();
  const currentUser = useAuthStore((state) => state.currentUser);

  const items = [
    { key: '/dashboard', icon: <DashboardOutlined />, label: <Link to="/dashboard">仪表盘</Link> },
    { key: '/profile', icon: <UserOutlined />, label: <Link to="/profile">个人资料</Link> },
    canReadUsers(currentUser?.systemPermissions)
      ? { key: '/users', icon: <UserOutlined />, label: <Link to="/users">用户</Link> }
      : null,
    { key: '/projects', icon: <ProjectOutlined />, label: <Link to="/projects">项目</Link> },
    { key: '/wbs', icon: <ScheduleOutlined />, label: <Link to="/wbs">WBS</Link> },
    { key: '/gantt', icon: <BarChartOutlined />, label: <Link to="/gantt">甘特图</Link> },
    { key: '/milestones', icon: <FlagOutlined />, label: <Link to="/milestones">里程碑</Link> },
    { key: '/resources', icon: <TeamOutlined />, label: <Link to="/resources">资源</Link> },
    { key: '/calendar', icon: <CalendarOutlined />, label: <Link to="/calendar">工作日历</Link> },
    { key: '/reports', icon: <FundOutlined />, label: <Link to="/reports">报表</Link> },
    { key: '/activity', icon: <UnorderedListOutlined />, label: <Link to="/activity">活动</Link> },
    hasSystemPermission(currentUser?.systemPermissions, 'settings.manage.system')
      ? { key: '/settings', icon: <SettingOutlined />, label: <Link to="/settings">设置</Link> }
      : null,
  ].filter(Boolean);

  return <Menu theme="dark" mode="inline" selectedKeys={[location.pathname]} items={items} style={{ height: '100%', borderRight: 0 }} />;
}
