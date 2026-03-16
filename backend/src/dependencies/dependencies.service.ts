import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { CreateDependencyDto } from './dto/create-dependency.dto';
import { UpdateDependencyDto } from './dto/update-dependency.dto';
import { DependencyValidatorService } from '../scheduling/dependency-validator.service';
import { DependencyRepository } from '../persistence/dependency.repository';

@Injectable()
export class DependenciesService {
  constructor(
    private readonly dependencyValidatorService: DependencyValidatorService,
    @Inject(DependencyRepository) private readonly dependencyRepository: DependencyRepository,
  ) {}

  async listByProject(projectId: string) {
    return this.dependencyRepository.listByProject(projectId);
  }

  async create(projectId: string, dto: CreateDependencyDto) {
    await this.dependencyValidatorService.validateCreate(projectId, dto, await this.dependencyRepository.listAll());
    return this.dependencyRepository.create(projectId, dto);
  }

  async update(dependencyId: string, dto: UpdateDependencyDto) {
    const current = (await this.dependencyRepository.listAll()).find((item) => item.id === dependencyId);
    if (!current) {
      throw new NotFoundException('Dependency not found');
    }

    await this.dependencyValidatorService.validateUpdate(dependencyId, current.projectId, dto, await this.dependencyRepository.listAll());
    const updated = await this.dependencyRepository.update(dependencyId, dto);
    if (!updated) {
      throw new NotFoundException('Dependency not found');
    }
    return updated;
  }

  async remove(dependencyId: string) {
    const deleted = await this.dependencyRepository.remove(dependencyId);
    if (!deleted) {
      throw new NotFoundException('Dependency not found');
    }
    return deleted;
  }

  async listAll() {
    return this.dependencyRepository.listAll();
  }
}
