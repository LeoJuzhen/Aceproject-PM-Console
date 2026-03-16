import { Card, Col, Progress, Row, Skeleton, Statistic, Table, Tag, Typography } from 'antd';
import { useHealthReportQuery } from './reports-api';

export function ProjectReportPage() {
  const { data, isLoading } = useHealthReportQuery();

  if (isLoading) {
    return <Skeleton active />;
  }

  const healthRows = [
    { key: '1', metric: '关键路径总时长', value: `${data?.criticalPathDays ?? 0} 天`, status: '正常' },
    { key: '2', metric: '逾期任务占比', value: `${Math.round((data?.overdueTaskRatio ?? 0) * 100)}%`, status: (data?.overdueTaskRatio ?? 0) > 0.1 ? '关注' : '正常' },
    { key: '3', metric: '资源超载成员', value: `${data?.resourceOverloadCount ?? 0}`, status: (data?.resourceOverloadCount ?? 0) > 0 ? '风险' : '正常' },
    { key: '4', metric: '阻塞任务数', value: `${data?.blockedTaskCount ?? 0}`, status: (data?.blockedTaskCount ?? 0) > 0 ? '关注' : '正常' },
  ];

  return (
    <Row gutter={[16, 16]}>
      <Col span={24}><Typography.Title level={3}>项目健康报表</Typography.Title></Col>
      <Col span={8}><Card><Statistic title="关键路径天数" value={data?.criticalPathDays ?? 0} suffix="天" /></Card></Col>
      <Col span={8}><Card><Statistic title="逾期任务" value={data?.overdueTaskCount ?? 0} /></Card></Col>
      <Col span={8}><Card><Progress percent={Math.max(0, 100 - Math.round((data?.overdueTaskRatio ?? 0) * 100))} /></Card></Col>
      <Col span={24}>
        <Card title="健康指标">
          <Table
            pagination={false}
            columns={[
              { title: '指标', dataIndex: 'metric', key: 'metric' },
              { title: '值', dataIndex: 'value', key: 'value' },
              { title: '状态', dataIndex: 'status', key: 'status', render: (status: string) => <Tag color={status === '风险' ? 'red' : status === '关注' ? 'orange' : 'green'}>{status}</Tag> },
            ]}
            dataSource={healthRows}
          />
        </Card>
      </Col>
    </Row>
  );
}
