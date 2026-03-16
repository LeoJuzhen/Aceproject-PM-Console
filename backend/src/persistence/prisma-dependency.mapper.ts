import { TaskDependencyRecord } from '../dependencies/dependency.types';

type PrismaDependencyShape = {
  id: string;
  predecessorTaskId: string;
  successorTaskId: string;
  type: 'FS' | 'SS' | 'FF' | 'SF';
  lagDays: number;
};

export function mapPrismaDependencyToRecord(
  dependency: PrismaDependencyShape,
  projectId: string,
): TaskDependencyRecord {
  return {
    id: dependency.id,
    projectId,
    predecessorTaskId: dependency.predecessorTaskId,
    successorTaskId: dependency.successorTaskId,
    type: dependency.type,
    lagDays: dependency.lagDays,
  };
}
