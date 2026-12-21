import { NextFunction, Request, Response } from 'express';
import {
  ForbiddenError,
  UnauthorizedError,
  UseBefore,
} from 'routing-controllers';

import { AuthenticatedRequest } from '@/middlewares/authenticated.decorator';
import { hasPermission, Permission } from '@/shared/permissions';

export function RequirePermission(
  permission: Permission,
): ReturnType<typeof UseBefore> {
  return UseBefore(
    (request: Request, _response: Response, next: NextFunction): void => {
      const auth = (request as Partial<AuthenticatedRequest>).auth;
      if (!auth) {
        next(new UnauthorizedError('Authentication is required'));
        return;
      }
      if (!hasPermission(auth.role, permission)) {
        next(
          new ForbiddenError(
            'You do not have permission to perform this action',
          ),
        );
        return;
      }
      next();
    },
  );
}
