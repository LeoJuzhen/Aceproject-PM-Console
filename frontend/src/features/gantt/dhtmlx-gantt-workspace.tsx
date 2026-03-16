import ReactGantt, { type GanttConfig, type Link as DhtmlxLink, type ReactGanttRef, type Task as DhtmlxTask } from '@dhtmlx/trial-react-gantt';
import '@dhtmlx/trial-react-gantt/dist/react-gantt.css';
import { Button, Form, InputNumber, Modal, Select, Space, Typography } from 'antd';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { CreateTaskPayload, TaskDatesPayload, TaskUpdatePayload } from '../tasks/tasks-api';
import type { CreateDependencyPayload, Dependency, UpdateDependencyPayload } from './dependencies-api';
import type { GanttDependency, GanttTask } from './gantt-api';
import type { GanttZoomLevel } from './gantt-drag';
import {
  getCreateDependencyPayload,
  getCreateTaskPayload,
  getTaskDatesPayload,
  getTaskUpdatePayload,
  getUpdateDependencyPayload,
  toDhtmlxLink,
  toDhtmlxTask,
} from './dhtmlx-gantt-adapter';
import './dhtmlx-gantt-workspace.css';

type DhtmlxGanttWorkspaceProps = {
  tasks: GanttTask[];
  dependencies: GanttDependency[];
  zoomLevel: GanttZoomLevel;
  showCriticalPath: boolean;
  criticalTaskIds: string[];
  readOnly?: boolean;
  onCreateTask: (payload: CreateTaskPayload) => Promise<{ id: string }>;
  onUpdateTask: (taskId: string, payload: TaskUpdatePayload) => Promise<void>;
  onUpdateTaskDates: (taskId: string, payload: TaskDatesPayload) => Promise<void>;
  onCreateDependency: (payload: CreateDependencyPayload) => Promise<Dependency>;
  onUpdateDependency: (dependencyId: string, payload: UpdateDependencyPayload) => Promise<void>;
  onDeleteDependency: (dependencyId: string) => Promise<void>;
};

type DependencyEditorValues = {
  type: 'FS' | 'SS' | 'FF' | 'SF';
  lagDays: number;
};

type EditingDependencyState = {
  id: string;
  source: string;
  target: string;
  type: 'FS' | 'SS' | 'FF' | 'SF';
  lagDays: number;
};

const STATUS_OPTIONS = [
  { key: 'NOT_STARTED', label: '未开始' },
  { key: 'IN_PROGRESS', label: '进行中' },
  { key: 'BLOCKED', label: '阻塞' },
  { key: 'COMPLETED', label: '已完成' },
];

const PRIORITY_OPTIONS = [
  { key: 'LOW', label: '低' },
  { key: 'MEDIUM', label: '中' },
  { key: 'HIGH', label: '高' },
  { key: 'CRITICAL', label: '紧急' },
];

const PROGRESS_OPTIONS = [0, 25, 50, 75, 100].map((value) => ({ key: value, label: `${value}%` }));
const DEPENDENCY_TYPE_OPTIONS = [
  { label: 'FS 完成后开始', value: 'FS' },
  { label: 'SS 同时开始', value: 'SS' },
  { label: 'FF 同时完成', value: 'FF' },
  { label: 'SF 开始后完成', value: 'SF' },
];
const DHTMLX_TO_APP_LINK_TYPE = {
  '0': 'FS',
  '1': 'SS',
  '2': 'FF',
  '3': 'SF',
} as const;
const APP_TO_DHTMLX_LINK_TYPE = {
  FS: '0',
  SS: '1',
  FF: '2',
  SF: '3',
} as const;

function getScales(zoomLevel: GanttZoomLevel) {
  if (zoomLevel === 'week') {
    return [
      { unit: 'month', step: 1, format: '%Y-%m' },
      { unit: 'week', step: 1, format: '第%W周', min_column_width: 80 },
    ];
  }

  return [
    { unit: 'month', step: 1, format: '%Y-%m' },
    { unit: 'day', step: 1, format: '%m-%d', min_column_width: 48 },
  ];
}

function normalizeDependencyType(type?: string): 'FS' | 'SS' | 'FF' | 'SF' {
  return DHTMLX_TO_APP_LINK_TYPE[type as keyof typeof DHTMLX_TO_APP_LINK_TYPE] ?? 'FS';
}

export function DhtmlxGanttWorkspace({
  tasks,
  dependencies,
  zoomLevel,
  showCriticalPath,
  criticalTaskIds,
  readOnly = false,
  onCreateTask,
  onUpdateTask,
  onUpdateTaskDates,
  onCreateDependency,
  onUpdateDependency,
  onDeleteDependency,
}: DhtmlxGanttWorkspaceProps) {
  const ganttRef = useRef<ReactGanttRef | null>(null);
  const [dependencyEditorForm] = Form.useForm<DependencyEditorValues>();
  const [editingDependency, setEditingDependency] = useState<EditingDependencyState | null>(null);
  const [isDependencyEditorSubmitting, setIsDependencyEditorSubmitting] = useState(false);
  const criticalTaskIdSet = useMemo(() => new Set(criticalTaskIds), [criticalTaskIds]);
  const taskMap = useMemo(() => new Map(tasks.map((task) => [task.id, task])), [tasks]);
  const taskNameMap = useMemo(() => Object.fromEntries(tasks.map((task) => [task.id, task.name])), [tasks]);
  const dhtmlxTasks = useMemo(() => tasks.map(toDhtmlxTask), [tasks]);
  const dhtmlxLinks = useMemo(() => dependencies.map(toDhtmlxLink), [dependencies]);

  useEffect(() => {
    if (editingDependency) {
      dependencyEditorForm.setFieldsValue({
        type: editingDependency.type,
        lagDays: editingDependency.lagDays,
      });
    } else {
      dependencyEditorForm.resetFields();
    }
  }, [dependencyEditorForm, editingDependency]);

  useEffect(() => {
    const instance = ganttRef.current?.instance as any;
    if (!instance || readOnly || typeof instance.attachEvent !== 'function') {
      return undefined;
    }

    const eventId = instance.attachEvent('onLinkDblClick', (id: string | number) => {
      const link = instance.getLink(id) as DhtmlxLink | undefined;
      if (!link) {
        return false;
      }

      setEditingDependency({
        id: String(id),
        source: String(link.source),
        target: String(link.target),
        type: normalizeDependencyType(link.type),
        lagDays: typeof link.lag === 'number' ? link.lag : 0,
      });
      return false;
    });

    return () => {
      if (typeof instance.detachEvent === 'function') {
        instance.detachEvent(eventId);
      }
    };
  }, [readOnly]);

  const config = useMemo(() => ({
    readonly: readOnly,
    drag_links: !readOnly,
    details_on_dblclick: true,
    auto_scheduling: false,
    highlight_critical_path: false,
    grid_width: 420,
    row_height: 38,
    scale_height: 56,
    show_links: true,
    open_tree_initially: true,
    buttons_left: [],
    buttons_right: ['gantt_cancel_btn', 'gantt_save_btn'],
    columns: [
      { name: 'text', label: '任务', tree: true, width: '*', resize: true },
      { name: 'start_date', label: '开始', align: 'center', width: 108, resize: true },
      { name: 'duration', label: '工期', align: 'center', width: 88, resize: true },
    ],
    scales: getScales(zoomLevel),
    lightbox: {
      sections: [
        { name: 'description', height: 70, map_to: 'description', type: 'textarea', focus: true },
        { name: 'status', height: 34, map_to: 'status', type: 'select', options: STATUS_OPTIONS },
        { name: 'priority', height: 34, map_to: 'priority', type: 'select', options: PRIORITY_OPTIONS },
        { name: 'progress', height: 34, map_to: 'progressPercent', type: 'select', options: PROGRESS_OPTIONS },
        { name: 'time', height: 72, map_to: 'auto', type: 'time' },
      ],
      project_sections: [
        { name: 'description', height: 70, map_to: 'description', type: 'textarea', focus: true },
        { name: 'status', height: 34, map_to: 'status', type: 'select', options: STATUS_OPTIONS },
        { name: 'priority', height: 34, map_to: 'priority', type: 'select', options: PRIORITY_OPTIONS },
        { name: 'time', height: 72, map_to: 'auto', type: 'time' },
      ],
      milestone_sections: [
        { name: 'description', height: 70, map_to: 'description', type: 'textarea', focus: true },
        { name: 'status', height: 34, map_to: 'status', type: 'select', options: STATUS_OPTIONS },
        { name: 'priority', height: 34, map_to: 'priority', type: 'select', options: PRIORITY_OPTIONS },
        { name: 'time', height: 72, map_to: 'auto', type: 'time' },
      ],
    },
  }) as unknown as GanttConfig, [readOnly, zoomLevel]);

  const templates = useMemo(() => ({
    task_class: (_start: Date, _end: Date, task: DhtmlxTask) => {
      if (showCriticalPath && criticalTaskIdSet.has(String(task.id))) {
        return 'gantt-critical-task';
      }

      return '';
    },
  }), [criticalTaskIdSet, showCriticalPath]);

  const handleDependencyEditorCancel = () => {
    setEditingDependency(null);
    dependencyEditorForm.resetFields();
  };

  const handleDependencyEditorSubmit = async () => {
    if (!editingDependency) {
      return;
    }

    const values = await dependencyEditorForm.validateFields();
    setIsDependencyEditorSubmitting(true);
    try {
      await onUpdateDependency(editingDependency.id, {
        predecessorTaskId: editingDependency.source,
        successorTaskId: editingDependency.target,
        type: values.type,
        lagDays: values.lagDays,
      });

      const instance = ganttRef.current?.instance as any;
      if (instance && typeof instance.getLink === 'function' && typeof instance.updateLink === 'function') {
        const link = instance.getLink(editingDependency.id) as DhtmlxLink | undefined;
        if (link) {
          link.type = APP_TO_DHTMLX_LINK_TYPE[values.type];
          link.lag = values.lagDays;
          instance.updateLink(editingDependency.id);
        }
      }

      handleDependencyEditorCancel();
    } finally {
      setIsDependencyEditorSubmitting(false);
    }
  };

  const handleDependencyDelete = async () => {
    if (!editingDependency) {
      return;
    }

    setIsDependencyEditorSubmitting(true);
    try {
      await onDeleteDependency(editingDependency.id);
      const instance = ganttRef.current?.instance as any;
      if (instance && typeof instance.deleteLink === 'function') {
        instance.deleteLink(editingDependency.id);
      }
      handleDependencyEditorCancel();
    } finally {
      setIsDependencyEditorSubmitting(false);
    }
  };

  const handleSave = async (
    entity: string,
    action: string,
    data: DhtmlxTask | DhtmlxLink,
    id: string | number,
  ) => {
    if (entity === 'task' || entity === 'tasks') {
      const task = data as DhtmlxTask;

      if (action === 'create') {
        const created = await onCreateTask(getCreateTaskPayload(task));
        return { id: created.id };
      }

      if (action === 'update') {
        const originalTask = taskMap.get(String(id));
        const taskPayload = getTaskUpdatePayload(task, originalTask);
        const taskDatesPayload = getTaskDatesPayload(task, originalTask);

        if (taskPayload) {
          await onUpdateTask(String(id), taskPayload);
        }

        if (taskDatesPayload) {
          await onUpdateTaskDates(String(id), taskDatesPayload);
        }

        return {};
      }

      return {};
    }

    if (entity === 'link' || entity === 'links') {
      const link = data as DhtmlxLink;

      if (action === 'create') {
        const created = await onCreateDependency(getCreateDependencyPayload(link));
        return { id: created.id };
      }

      if (action === 'update') {
        await onUpdateDependency(String(id), getUpdateDependencyPayload(link));
        return {};
      }

      if (action === 'delete') {
        await onDeleteDependency(String(id));
        return {};
      }
    }

    return {};
  };

  return (
    <div className="dhtmlx-gantt-shell" data-testid="dhtmlx-gantt-shell">
      <ReactGantt
        ref={ganttRef as any}
        tasks={dhtmlxTasks}
        links={dhtmlxLinks}
        config={config}
        templates={templates}
        data={{ save: handleSave }}
        className="dhtmlx-gantt-workspace"
      />
      <Modal
        open={Boolean(editingDependency)}
        title="编辑依赖关系"
        onCancel={handleDependencyEditorCancel}
        onOk={handleDependencyEditorSubmit}
        okText="保存"
        cancelText="取消"
        confirmLoading={isDependencyEditorSubmitting}
        destroyOnHidden
      >
        {editingDependency ? (
          <Space direction="vertical" style={{ width: '100%' }} size="middle">
            <Typography.Text type="secondary">
              依赖 ID：{editingDependency.id}
            </Typography.Text>
            <Typography.Text type="secondary">
              {taskNameMap[editingDependency.source] ?? editingDependency.source} → {taskNameMap[editingDependency.target] ?? editingDependency.target}
            </Typography.Text>
            <Typography.Text type="secondary">
              提示：lagDays 表示前置与后置任务之间的间隔天数。
            </Typography.Text>
            <Form form={dependencyEditorForm} layout="vertical">
              <Form.Item label="依赖类型" name="type" rules={[{ required: true, message: '请选择依赖类型' }]}>
                <Select options={DEPENDENCY_TYPE_OPTIONS} />
              </Form.Item>
              <Form.Item label="依赖天数" name="lagDays" rules={[{ required: true, message: '请输入依赖天数' }]}>
                <InputNumber min={0} precision={0} style={{ width: '100%' }} />
              </Form.Item>
            </Form>
            <Space>
              <Button danger onClick={handleDependencyDelete} loading={isDependencyEditorSubmitting}>
                删除这条依赖
              </Button>
            </Space>
          </Space>
        ) : null}
      </Modal>
    </div>
  );
}
