export type PersistenceDriver = 'in-memory' | 'prisma';

export function getPersistenceDriver(): PersistenceDriver {
  const value = process.env.PERSISTENCE_DRIVER?.trim().toLowerCase();
  return value === 'prisma' ? 'prisma' : 'in-memory';
}

export function isPrismaPersistenceEnabled(): boolean {
  return getPersistenceDriver() === 'prisma';
}
