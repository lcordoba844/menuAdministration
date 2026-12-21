import {
  IsArray,
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsString,
  IsUUID,
  MinLength,
} from 'class-validator';
import { JwtPayload } from 'jsonwebtoken';

import { UserRole } from '@/models/user.model';
import { IsOmittable } from '@/shared/is-omittable.decorator';
import { Permission } from '@/shared/permissions';

export interface AuthPayload extends JwtPayload {
  userId: string;
  role: UserRole;
}

export class LoginRequest {
  @IsEmail()
  @IsNotEmpty()
  email!: string;

  @IsString()
  @IsNotEmpty()
  password!: string;
}

export class LoginResponse {
  @IsString()
  jwt!: string;
}

export class RegisterRequest {
  @IsOmittable()
  @IsEnum(UserRole)
  role?: UserRole;

  @IsEmail()
  @IsNotEmpty()
  email!: string;

  @IsString()
  @MinLength(8)
  password!: string;
}

export class RegisterResponse {
  @IsString()
  id!: string;

  @IsString()
  email!: string;
}

export class SessionUserResponse {
  @IsUUID(4)
  id!: string;

  @IsEnum(UserRole)
  role!: UserRole;

  @IsArray()
  @IsEnum(Permission, { each: true })
  permissions!: Permission[];
}
