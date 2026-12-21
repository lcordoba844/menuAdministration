import * as bcrypt from 'bcrypt';
import { HttpError } from 'routing-controllers';
import { Transaction } from 'sequelize';
import { Service } from 'typedi';

import { RegisterResponse } from '@/application/auth/auth.dto';
import { ConfigService } from '@/application/config/config.service';
import { SetupRequest } from '@/application/setup/setup.dto';
import { sequelize } from '@/config/sequelize';
import { ConfigKey, ConfigType } from '@/models/config.model';
import User, { UserRole } from '@/models/user.model';

@Service()
export class SetupService {
  constructor(private readonly configService: ConfigService) {}

  public async isRequired(transaction?: Transaction): Promise<boolean> {
    return (
      (await this.configService.getBoolean(
        ConfigKey.SETUP_COMPLETED,
        transaction,
      )) !== true
    );
  }

  public async complete(request: SetupRequest): Promise<RegisterResponse> {
    const password = await bcrypt.hash(request.password, 10);

    return sequelize.transaction(async (transaction) => {
      await sequelize.query('LOCK TABLE "configs" IN EXCLUSIVE MODE', {
        transaction,
      });
      if (!(await this.isRequired(transaction))) {
        throw new HttpError(409, 'Platform setup is already complete');
      }

      await this.configService.initValue(
        ConfigKey.LANGUAGE,
        ConfigType.STRING,
        request.language,
        transaction,
      );
      await this.configService.initValue(
        ConfigKey.SETUP_COMPLETED,
        ConfigType.BOOLEAN,
        true,
        transaction,
      );

      const user = await User.create(
        {
          email: request.email,
          password,
          role: UserRole.admin,
          enabled: true,
        },
        { transaction },
      );

      return { id: user.id, email: user.email };
    });
  }
}
