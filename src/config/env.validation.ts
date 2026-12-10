import { plainToInstance, Type } from 'class-transformer';
import {
  IsInt,
  IsString,
  IsNotEmpty,
  Matches,
  Min,
  Max,
  validateSync,
} from 'class-validator';

class EnvironmentVariables {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(65535)
  PORT: number = 3000;

  @IsString()
  @IsNotEmpty()
  @Matches(/^mongodb(\+srv)?:\/\/\S+$/, {
    message: 'MONGODB_URI must be a valid MongoDB connection string',
  })
  MONGODB_URI!: string;
}

export function validate(config: Record<string, unknown>) {
  const validatedConfig = plainToInstance(EnvironmentVariables, config);

  const errors = validateSync(validatedConfig, {
    skipMissingProperties: false,
  });

  if (errors.length > 0) {
    throw new Error(
      `Invalid environment configuration: ${errors
        .map((error) => error.property)
        .join(', ')}`,
    );
  }

  return validatedConfig;
}
