import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { GanttHost } from './gantt-host';

const rows = [
  { key: 'task_a', name: '项目启动', startDate: '2026-03-10', endDate: '2026-03-14', dependency: '无', critical: true },
  { key: 'task_b', name: '需求评审', startDate: '2026-03-15', endDate: '2026-03-18', dependency: 'FS: task_a', critical: false },
];

const ganttData = {
  data: [
    { id: 'task_a', text: '项目启动', start_date: '2026-03-10', end_date: '2026-03-14', progress: 0.6, parent: 0, open: true },
    { id: 'task_b', text: '需求评审', start_date: '2026-03-15', end_date: '2026-03-18', progress: 0.2, parent: 0, open: true },
  ],
  links: [{ id: 'dep_1', source: 'task_a', target: 'task_b', type: 'FS' }],
};

describe('GanttHost', () => {
  it('renders draggable task bar and both resize handles', () => {
    render(
      <GanttHost
        rows={rows}
        ganttData={ganttData}
        renderMode="gantt"
        onDateChange={vi.fn()}
        onSelectTask={vi.fn()}
        onEditTask={vi.fn()}
      />,
    );

    expect(screen.getAllByTestId('gantt-bar-task_a').length).toBeGreaterThan(0);
    expect(screen.getAllByTestId('gantt-resize-start-task_a').length).toBeGreaterThan(0);
    expect(screen.getAllByTestId('gantt-resize-task_a').length).toBeGreaterThan(0);
  });

  it('renders human-readable chinese action labels in gantt mode', () => {
    render(
      <GanttHost
        rows={rows}
        ganttData={ganttData}
        renderMode="gantt"
        onDateChange={vi.fn()}
        onSelectTask={vi.fn()}
        onEditTask={vi.fn()}
      />,
    );

    expect(screen.getAllByRole('button', { name: '提前 1 天' }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole('button', { name: /编\s*辑/ }).length).toBeGreaterThan(0);
  });

  it('renders timeline header in day view', () => {
    render(
      <GanttHost
        rows={rows}
        ganttData={ganttData}
        renderMode="gantt"
        zoomLevel="day"
        onDateChange={vi.fn()}
        onSelectTask={vi.fn()}
        onEditTask={vi.fn()}
      />,
    );

    expect(screen.getAllByTestId('gantt-timeline')[0]).toBeInTheDocument();
    expect(screen.getAllByText('03-10')[0]).toBeInTheDocument();
  });

  it('renders a shared fixed metadata column for the header and each row', () => {
    render(
      <GanttHost
        rows={rows}
        ganttData={ganttData}
        renderMode="gantt"
        zoomLevel="day"
        onDateChange={vi.fn()}
        onSelectTask={vi.fn()}
        onEditTask={vi.fn()}
      />,
    );

    const headerGrid = screen.getByTestId('gantt-header-grid');
    const headerSidebar = screen.getByTestId('gantt-header-sidebar');
    const rowSidebar = screen.getByTestId('gantt-row-sidebar-task_a');
    const rowCanvas = screen.getByTestId('gantt-row-canvas-task_a');

    expect(headerGrid).toHaveStyle({ paddingLeft: '12px', paddingRight: '12px' });
    expect(headerSidebar).toBeInTheDocument();
    expect(rowSidebar).toBeInTheDocument();
    expect(rowCanvas).toBeInTheDocument();
    expect(headerSidebar).toHaveStyle({ width: rowSidebar.style.width });
  });

  it('syncs header scroll with body scroll', () => {
    render(
      <GanttHost
        rows={rows}
        ganttData={ganttData}
        renderMode="gantt"
        zoomLevel="day"
        onDateChange={vi.fn()}
        onSelectTask={vi.fn()}
        onEditTask={vi.fn()}
      />,
    );

    const header = screen.getAllByTestId('gantt-header-scroll')[0] as HTMLDivElement;
    const body = screen.getAllByTestId('gantt-body-scroll')[0] as HTMLDivElement;

    Object.defineProperty(body, 'scrollLeft', { value: 120, writable: true });
    fireEvent.scroll(body);

    expect(header.scrollLeft).toBe(120);
  });
});

