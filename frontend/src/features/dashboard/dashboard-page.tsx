import { Card, Col, Progress, Row, Skeleton, Statistic, Table, Tag, Typography } from 'antd';
import { useDashboardSummaryQuery } from './dashboard-api';

const upcomingRows = [
  { key: '1', task: '需求评审', dueDate: '2026-03-18', status: '即将到期' },
  { key: '2', task: '接口联调', dueDate: '2026-03-22', status: '进行中' },
];

export function DashboardPage() {
  const { data, isLoading } = useDashboardSummaryQuery();

  if (isLoading) {
    return <Skeleton active />;
  }

  return (
    <Row gutter={[16, 16]}>
      <Col span={24}><Typography.Title level={3}>项目仪表盘</Typography.Title></Col>
      <Col span={6}><Card><Statistic title="进行中项目" value={data?.activeProjects ?? 0} /></Card></Col>
      <Col span={6}><Card><Statistic title="逾期任务" value={data?.overdueTasks ?? 0} /></Card></Col>
      <Col span={6}><Card><Statistic title="关键风险" value={data?.criticalRisks ?? 0} /></Card></Col>
      <Col span={6}><Card><Progress type="circle" percent={data?.overallHealth ?? 0} /></Card></Col>
      <Col span={24}>
        <Card title="即将到期任务">
          <Table
            pagination={false}
            columns={[
              { title: '任务', dataIndex: 'task', key: 'task' },
              { title: '截止日期', dataIndex: 'dueDate', key: 'dueDate' },
              { title: '状态', dataIndex: 'status', key: 'status', render: (status: string) => <Tag color={status === '即将到期' ? 'orange' : 'blue'}>{status}</Tag> },
            ]}
            dataSource={upcomingRows}
          />
        </Card>
      </Col>
    </Row>
  );
}
