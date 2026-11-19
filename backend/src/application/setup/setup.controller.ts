import { Body, Get, JsonController, Post } from 'routing-controllers';
import { OpenAPI, ResponseSchema } from 'routing-controllers-openapi';
import { Service } from 'typedi';

import { RegisterResponse } from '@/application/auth/auth.dto';
import {
  SetupRequest,
  SetupStatusResponse,
} from '@/application/setup/setup.dto';
import { SetupService } from '@/application/setup/setup.service';

@JsonController('/setup')
@Service()
export class SetupController {
  constructor(private readonly setupService: SetupService) {}

  @Get('/status')
  @OpenAPI({ summary: 'Check whether platform setup is required' })
  @ResponseSchema(SetupStatusResponse)
  public async status(): Promise<SetupStatusResponse> {
    return { setupRequired: await this.setupService.isRequired() };
  }

  @Post()
  @OpenAPI({ summary: 'Complete first-run setup' })
  @ResponseSchema(RegisterResponse)
  public async complete(
    @Body() request: SetupRequest,
  ): Promise<RegisterResponse> {
    return this.setupService.complete(request);
  }
}
