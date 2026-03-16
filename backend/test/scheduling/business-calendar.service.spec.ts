import { BusinessCalendarService } from '../../src/scheduling/business-calendar.service';

describe('BusinessCalendarService', () => {
  const service = new BusinessCalendarService();
  const calendar = {
    workingDays: ['MON', 'TUE', 'WED', 'THU', 'FRI'],
    holidays: ['2026-05-01'],
  };

  it('skips weekends', () => {
    const saturday = new Date('2026-03-14T00:00:00.000Z');
    expect(service.isWorkingDay(saturday, calendar)).toBe(false);
  });

  it('skips configured holidays', () => {
    const holiday = new Date('2026-05-01T00:00:00.000Z');
    expect(service.isWorkingDay(holiday, calendar)).toBe(false);
  });

  it('computes next working date', () => {
    const result = service.nextWorkingDate(new Date('2026-03-14T00:00:00.000Z'), calendar);
    expect(result.toISOString()).toBe('2026-03-16T00:00:00.000Z');
  });

  it('computes duration across calendar boundaries', () => {
    const result = service.countWorkingDays(
      new Date('2026-04-29T00:00:00.000Z'),
      new Date('2026-05-05T00:00:00.000Z'),
      calendar,
    );

    expect(result).toBe(4);
  });
});
