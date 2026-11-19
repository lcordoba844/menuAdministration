import { Column, DataType, Model, Table } from 'sequelize-typescript';

export enum ConfigKey {
  LANGUAGE = 'LANGUAGE',
  SETUP_COMPLETED = 'SETUP_COMPLETED',
}

export enum ConfigType {
  NUMBER = 'number',
  STRING = 'string',
  BOOLEAN = 'boolean',
}

@Table({
  tableName: 'configs',
  timestamps: false,
})
export default class Config extends Model {
  @Column({
    type: DataType.ENUM(...Object.values(ConfigKey)),
    primaryKey: true,
    allowNull: false,
    validate: { isIn: [Object.values(ConfigKey)] },
  })
  key!: ConfigKey;

  @Column({
    type: DataType.TEXT,
    allowNull: false,
  })
  value!: string;

  @Column({
    type: DataType.ENUM(...Object.values(ConfigType)),
    allowNull: false,
    validate: { isIn: [Object.values(ConfigType)] },
  })
  type!: ConfigType;
}
