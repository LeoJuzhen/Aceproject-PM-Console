import '@testing-library/jest-dom/vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { GanttTimeline } from './gantt-timeline';

describe('GanttTimeline', () => {
  const calendar = {
    workingDays: ['MON', 'TUE', 'WED', 'THU', 'FRI'],
    holidays: ['2026-03-12'],
  };

  it('renders day labels', () => {
    render(React.createElement(GanttTimeline, { baseDate: '2026-03-10', rangeDays: 4, zoomLevel: 'day', calendar }));
    expect(screen.getByText('03-10')).toBeInTheDocument();
    expect(screen.getByText('03-14')).toBeInTheDocument();
  });

  it('marks holiday cells', () => {
    render(React.createElement(GanttTimeline, { baseDate: '2026-03-10', rangeDays: 4, zoomLevel: 'day', calendar }));
    const holidayCell = screen.getAllByTestId('timeline-day-2026-03-12')[0];
    expect(holidayCell.getAttribute('data-kind')).toBe('holiday');
  });
});

