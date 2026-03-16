import { readFileSync } from 'node:fs';
import { join } from 'node:path';

describe('Prisma schema', () => {
  it('contains the core models required for the PM system', () => {
    const schema = readFileSync(join(process.cwd(), 'prisma', 'schema.prisma'), 'utf8');

    expect(schema).toContain('model User');
    expect(schema).toContain('model Project');
    expect(schema).toContain('model ProjectMember');
    expect(schema).toContain('model ProjectSetting');
    expect(schema).toContain('model ProjectCalendar');
    expect(schema).toContain('model CalendarHoliday');
    expect(schema).toContain('model Task');
    expect(schema).toContain('model TaskDependency');
    expect(schema).toContain('model Milestone');
  });
});
