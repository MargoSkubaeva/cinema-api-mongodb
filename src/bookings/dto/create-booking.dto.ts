
import { ApiProperty } from '@nestjs/swagger';
import {
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsInt,
  IsPositive,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class SeatDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  @IsPositive()
  row: number;

  @ApiProperty({ example: 2 })
  @IsInt()
  @IsPositive()
  seat: number;
}

export class CreateBookingDto {
  @ApiProperty({ type: [SeatDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayUnique((item: SeatDto) => `${item.row}-${item.seat}`)
  @ValidateNested({ each: true })
  @Type(() => SeatDto)
  seats: SeatDto[];
}
