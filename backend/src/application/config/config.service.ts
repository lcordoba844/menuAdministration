import { NotFoundError } from 'routing-controllers';
import { Transaction } from 'sequelize';
import { Service } from 'typedi';

import Config, { ConfigKey, ConfigType } from '@/models/config.model';

export type ConfigValue = string | number | boolean;

@Service()
export class ConfigService {
  private async getValue(
    key: ConfigKey,
    transaction?: Transaction,
  ): Promise<ConfigValue | undefined> {
    const config = await Config.findByPk(key, { transaction });
    if (!config) return undefined;

    switch (config.type) {
      case ConfigType.STRING:
        return config.value;
      case ConfigType.NUMBER: {
        const value = Number(config.value);
        if (config.value.trim() !== '' && Number.isFinite(value)) {
          return value;
        }
        break;
      }
      case ConfigType.BOOLEAN:
        if (config.value === 'true') return true;
        if (config.value === 'false') return false;
        break;
    }

    throw new Error(`Invalid stored configuration value for ${key}`);
  }

  public async getString(
    key: ConfigKey,
    transaction?: Transaction,
  ): Promise<string | undefined> {
    const value = await this.getValue(key, transaction);
    if (value !== undefined && typeof value !== 'string') {
      throw new Error(`Configuration ${key} is not a string`);
    }
    return value;
  }

  public async getNumber(
    key: ConfigKey,
    transaction?: Transaction,
  ): Promise<number | undefined> {
    const value = await this.getValue(key, transaction);
    if (value !== undefined && typeof value !== 'number') {
      throw new Error(`Configuration ${key} is not a number`);
    }
    return value;
  }

  public async getBoolean(
    key: ConfigKey,
    transaction?: Transaction,
  ): Promise<boolean | undefined> {
    const value = await this.getValue(key, transaction);
    if (value !== undefined && typeof value !== 'boolean') {
      throw new Error(`Configuration ${key} is not a boolean`);
    }
    return value;
  }

  public async initValue(
    key: ConfigKey,
    type: ConfigType,
    value: ConfigValue,
    transaction?: Transaction,
  ): Promise<void> {
    this.validateValue(key, type, value);

    await Config.create({ key, value: String(value), type }, { transaction });
  }

  public async setValue(
    key: ConfigKey,
    value: ConfigValue,
    transaction?: Transaction,
  ): Promise<void> {
    const config = await Config.findByPk(key, { transaction });
    if (!config) {
      throw new NotFoundError(`Configuration ${key} is not initialized`);
    }

    this.validateValue(key, config.type, value);
    await config.update({ value: String(value) }, { transaction });
  }

  private validateValue(
    key: ConfigKey,
    type: ConfigType,
    value: ConfigValue,
  ): void {
    const matchesType =
      (type === ConfigType.STRING && typeof value === 'string') ||
      (type === ConfigType.NUMBER && typeof value === 'number') ||
      (type === ConfigType.BOOLEAN && typeof value === 'boolean');
    if (!matchesType) {
      throw new Error(`Configuration ${key} requires a ${type} value`);
    }
    if (typeof value === 'number' && !Number.isFinite(value)) {
      throw new Error(`Configuration ${key} must be a valid value`);
    }
  }
}
