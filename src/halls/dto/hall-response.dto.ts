import { ApiProperty } from '@nestjs/swagger';
import { HallDocument } from '../schemas/hall.schema';

export class HallSeatResponseDto {
  @ApiProperty({ example: 1 })
  row!: number;

  @ApiProperty({ example: 1 })
  seat!: number;
}

export class HallResponseDto {
  @ApiProperty({
    example: '507f1f77bcf86cd799439012',
    description: 'MongoDB ObjectId as a string',
  })
  id!: string;

  @ApiProperty({ example: 'Main Hall' })
  name!: string;

  @ApiProperty({ example: 3 })
  rows!: number;

  @ApiProperty({ example: 5 })
  seatsPerRow!: number;

  constructor(hall: HallDocument) {
    this.id = hall._id.toString();
    this.name = hall.name;
    this.rows = hall.rows;
    this.seatsPerRow = hall.seatsPerRow;
  }
}

export class HallWithSeatsResponseDto extends HallResponseDto {
  @ApiProperty({
    type: HallSeatResponseDto,
    isArray: true,
  })
  seats!: HallSeatResponseDto[];

  constructor(hall: HallDocument, seats: HallSeatResponseDto[]) {
    super(hall);
    this.seats = seats;
  }
}
