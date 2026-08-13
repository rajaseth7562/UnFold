import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export type AuthenticatedUser = { id: string; email: string; role: 'MEMBER' | 'ADMIN' };

export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): AuthenticatedUser =>
    context.switchToHttp().getRequest<{ user: AuthenticatedUser }>().user,
);
