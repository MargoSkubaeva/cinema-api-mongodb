
import { ApiProperty } from '@nestjs/swagger';

export class ShowingResponseDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ example: 'Interstellar' })
  film!: string;

  @ApiProperty({ example: 'Main Hall' })
  hall!: string;

  @ApiProperty({
    example: '2026-12-20T18:00:00.000Z',
    format: 'date-time',
  })
  startsAt!: string;

  @ApiProperty({
    example: 12500,
    description: 'Price in kopecks',
  })
  price!: number;
}

export class PaginatedShowingsResponseDto {
  @ApiProperty({ type: [ShowingResponseDto] })
  items!: ShowingResponseDto[];

  @ApiProperty({ example: 4 })
  total!: number;

  @ApiProperty({ example: 1 })
  page!: number;

  @ApiProperty({ example: 20 })
  limit!: number;
}
