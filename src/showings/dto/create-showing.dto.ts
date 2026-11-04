
import { ApiProperty } from '@nestjs/swagger';
import {
  IsInt,
  IsISO8601,
  IsNotEmpty,
  IsPositive,
  IsString,
  IsUUID,
} from 'class-validator';

export class CreateShowingDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  filmId: string;

  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  hallId: string;

  @ApiProperty({ example: '2026-12-20T18:00:00Z' })
  @IsString()
  @IsNotEmpty()
  @IsISO8601({ strict: true })
  startsAt: string;

  @ApiProperty({ example: 12500, description: 'Price in kopecks' })
  @IsInt()
  @IsPositive()
  price: number;
}
