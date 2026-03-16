import { useEffect } from 'react';
import { Button, Card, Descriptions, Form, Input, InputNumber, Select, Space, Tag, message } from 'antd';
import { useProjectCalendarQuery, useUpdateProjectCalendarMutation } from './calendar-api';

type CalendarFormValues = {
  workdayStartHour: number;
  workdayEndHour: number;
  workingDays: string[];
  holidays: string;
};

const weekdayOptions = [
  { label: 'Mon', value: 'MON' },
  { label: 'Tue', value: 'TUE' },
  { label: 'Wed', value: 'WED' },
  { label: 'Thu', value: 'THU' },
  { label: 'Fri', value: 'FRI' },
  { label: 'Sat', value: 'SAT' },
  { label: 'Sun', value: 'SUN' },
];

export function TeamCalendarPage() {
  const [form] = Form.useForm<CalendarFormValues>();
  const { data, isLoading } = useProjectCalendarQuery();
  const updateMutation = useUpdateProjectCalendarMutation();

  useEffect(() => {
    if (data) {
      form.setFieldsValue({
        workdayStartHour: data.workdayStartHour,
        workdayEndHour: data.workdayEndHour,
        workingDays: data.workingDays,
        holidays: data.holidays.join('\n'),
      });
    }
  }, [data, form]);

  const handleSubmit = async (values: CalendarFormValues) => {
    await updateMutation.mutateAsync({
      workdayStartHour: values.workdayStartHour,
      workdayEndHour: values.workdayEndHour,
      workingDays: values.workingDays,
      holidays: values.holidays
        .split(/\r?\n/)
        .map((item) => item.trim())
        .filter(Boolean),
    });
    message.success('团队工作日历已更新');
  };

  return (
    <Card title="团队工作日历" loading={isLoading}>
      <Descriptions column={2} style={{ marginBottom: 16 }}>
        <Descriptions.Item label="工作时间">
          {data ? `${data.workdayStartHour}:00 - ${data.workdayEndHour}:00` : '-'}
        </Descriptions.Item>
        <Descriptions.Item label="工作日">
          {(data?.workingDays ?? []).map((day) => (
            <Tag key={day}>{day}</Tag>
          ))}
        </Descriptions.Item>
      </Descriptions>
      <Form form={form} layout="vertical" onFinish={handleSubmit}>
        <Space size="large" align="start" style={{ width: '100%', marginBottom: 8 }}>
          <Form.Item label="开始小时" name="workdayStartHour" style={{ minWidth: 180 }}>
            <InputNumber min={0} max={23} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item label="结束小时" name="workdayEndHour" style={{ minWidth: 180 }}>
            <InputNumber min={1} max={24} style={{ width: '100%' }} />
          </Form.Item>
        </Space>
        <Form.Item label="工作日" name="workingDays">
          <Select mode="multiple" options={weekdayOptions} />
        </Form.Item>
        <Form.Item label="节假日（每行一个 YYYY-MM-DD）" name="holidays">
          <Input.TextArea rows={5} />
        </Form.Item>
        <Button type="primary" htmlType="submit" loading={updateMutation.isPending}>保存日历</Button>
      </Form>
    </Card>
  );
}
