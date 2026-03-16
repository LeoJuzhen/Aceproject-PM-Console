import { ForbiddenException } from '@nestjs/common';

export function assertSystemPermission(isAllowed: boolean) {
  if (!isAllowed) {
    throw new ForbiddenException('Missing required system permission');
  }
}

export function assertProjectPermission(isAllowed: boolean) {
  if (!isAllowed) {
    throw new ForbiddenException('Missing required project permission');
  }
}
