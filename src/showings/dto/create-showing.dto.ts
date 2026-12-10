import { ApiProperty } from '@nestjs/swagger';
import {
  IsMongoId,
  IsISO8601,
  IsString,
  IsNotEmpty,
  IsInt,
  Min,
} from 'class-validator';

export class CreateShowingDto {
  @ApiProperty({
    example: '507f1f77bcf86cd799439011',
    description: 'Film ObjectId',
  })
  @IsMongoId()
  filmId!: string;

  @ApiProperty({
    example: '507f1f77bcf86cd799439012',
    description: 'Hall ObjectId',
  })
  @IsMongoId()
  hallId!: string;

  @ApiProperty({
    example: '2027-01-10T18:00:00.000Z',
  })
  @IsString()
  @IsNotEmpty()
  @IsISO8601({ strict: true })
  startsAt!: string;

  @ApiProperty({
    example: 12500,
    description: 'Ticket price in kopecks',
  })
  @IsInt()
  @Min(1)
  price!: number;
}
