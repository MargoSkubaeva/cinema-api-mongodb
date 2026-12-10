import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Min } from 'class-validator';

export class SeatDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  @Min(1)
  row!: number;

  @ApiProperty({ example: 2 })
  @IsInt()
  @Min(1)
  seat!: number;
}
