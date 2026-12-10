import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';
import { BookingSeat, BookingSeatSchema } from './booking-seat.schema';

@Schema()
export class Booking {
  _id!: Types.ObjectId;

  @Prop({
    type: [BookingSeatSchema],
    required: true,
    validate: {
      validator: (seats: BookingSeat[]) => seats.length > 0,
      message: 'Booking must contain at least one seat',
    },
  })
  seats!: BookingSeat[];

  @Prop({
    type: Number,
    required: true,
    min: 1,
    validate: Number.isInteger,
  })
  totalPrice!: number;

  @Prop({
    type: Date,
    required: true,
    default: Date.now,
  })
  createdAt!: Date;
}

export const BookingSchema = SchemaFactory.createForClass(Booking);
