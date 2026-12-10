import { ApiProperty } from '@nestjs/swagger';
import {
  IsInt,
  IsNotEmpty,
  IsPositive,
  IsString,
  Max,
  Min,
} from 'class-validator';

export class CreateFilmDto {
  @ApiProperty({ example: 'Interstellar' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ example: 169 })
  @IsInt()
  @IsPositive()
  durationMinutes: number;

  @ApiProperty({ example: 2014 })
  @IsInt()
  @Min(1888)
  @Max(2100)
  releaseYear: number;
}
