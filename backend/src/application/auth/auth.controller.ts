import {
  Body,
  ForbiddenError,
  Get,
  JsonController,
  Post,
  Req,
} from 'routing-controllers';
import { OpenAPI, ResponseSchema } from 'routing-controllers-openapi';
import { Service } from 'typedi';

import {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  SessionUserResponse,
} from '@/application/auth/auth.dto';
import { AuthService } from '@/application/auth/auth.service';
import {
  Authenticated,
  AuthenticatedRequest,
} from '@/middlewares/authenticated.decorator';
import { RequirePermission } from '@/middlewares/require-permission.decorator';
import {
  getPermissions,
  hasPermission,
  Permission,
} from '@/shared/permissions';

@JsonController('/auth')
@Service()
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Get('/me')
  @Authenticated()
  @OpenAPI({ summary: 'Get the current user and permissions' })
  @ResponseSchema(SessionUserResponse)
  public getSession(@Req() request: AuthenticatedRequest): SessionUserResponse {
    return {
      id: request.auth.userId,
      role: request.auth.role,
      permissions: getPermissions(request.auth.role),
    };
  }

  @Post('/login')
  @OpenAPI({
    summary: 'Authenticate user and retrieve a JWT',
    responses: {
      '401': { description: 'Invalid credentials or disabled account' },
    },
  })
  @ResponseSchema(LoginResponse)
  public async login(@Body() request: LoginRequest): Promise<LoginResponse> {
    const jwt = await this.authService.login(request);
    return { jwt };
  }

  @Post('/register')
  @RequirePermission(Permission.CreateUsers)
  @Authenticated()
  @OpenAPI({
    summary: 'Create a new user account',
    responses: {
      '409': { description: 'Email already in use' },
    },
  })
  @ResponseSchema(RegisterResponse)
  public async register(
    @Body() request: RegisterRequest,
    @Req() authenticatedRequest: AuthenticatedRequest,
  ): Promise<RegisterResponse> {
    if (
      request.role !== undefined &&
      !hasPermission(authenticatedRequest.auth.role, Permission.AssignUserRoles)
    ) {
      throw new ForbiddenError(
        'You do not have permission to assign user roles',
      );
    }
    return await this.authService.createAccount(
      request,
      authenticatedRequest.auth.userId,
    );
  }
}
