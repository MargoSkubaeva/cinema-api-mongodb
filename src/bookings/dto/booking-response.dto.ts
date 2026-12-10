import { ApiProperty } from '@nestjs/swagger';
import { Types } from 'mongoose';

import { Booking } from '../../showings/schemas/booking.schema';
import { SeatDto } from './seat.dto';

export class BookingResponseDto {
  @ApiProperty({
    example: '507f1f77bcf86cd799439014',
  })
  id!: string;

  @ApiProperty({
    example: '507f1f77bcf86cd799439013',
  })
  showingId!: string;

  @ApiProperty({
    type: SeatDto,
    isArray: true,
  })
  seats!: SeatDto[];

  @ApiProperty({ example: 25000 })
  totalPrice!: number;

  constructor(booking: Booking, showingId: Types.ObjectId) {
    this.id = booking._id.toString();
    this.showingId = showingId.toString();

    this.seats = booking.seats.map((seat) => ({
      row: seat.row,
      seat: seat.seat,
    }));

    this.totalPrice = booking.totalPrice;
  }
}

export class ShowingSeatResponseDto {
  @ApiProperty({ example: 1 })
  row!: number;

  @ApiProperty({ example: 2 })
  seat!: number;

  @ApiProperty({ example: false })
  isBooked!: boolean;
}
