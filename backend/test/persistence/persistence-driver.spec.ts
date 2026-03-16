import { getPersistenceDriver, isPrismaPersistenceEnabled } from '../../src/persistence/persistence-driver';

describe('persistence driver', () => {
  const originalValue = process.env.PERSISTENCE_DRIVER;

  afterEach(() => {
    if (originalValue === undefined) {
      delete process.env.PERSISTENCE_DRIVER;
    } else {
      process.env.PERSISTENCE_DRIVER = originalValue;
    }
  });

  it('defaults to in-memory', () => {
    delete process.env.PERSISTENCE_DRIVER;
    expect(getPersistenceDriver()).toBe('in-memory');
    expect(isPrismaPersistenceEnabled()).toBe(false);
  });

  it('enables prisma when configured', () => {
    process.env.PERSISTENCE_DRIVER = 'prisma';
    expect(getPersistenceDriver()).toBe('prisma');
    expect(isPrismaPersistenceEnabled()).toBe(true);
  });
});
