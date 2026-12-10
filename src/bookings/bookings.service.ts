import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import { Showing } from '../showings/schemas/showing.schema';
import { ShowingsService } from '../showings/showings.service';

import { CreateBookingDto } from './dto/create-booking.dto';

import {
  BookingResponseDto,
  ShowingSeatResponseDto,
} from './dto/booking-response.dto';

import { parseObjectId } from '../common/utils/object-id.util';

@Injectable()
export class BookingsService {
  constructor(
    @InjectModel(Showing.name)
    private readonly showingModel: Model<Showing>,

    private readonly showingsService: ShowingsService,
  ) {}

  async create(
    showingId: string,
    dto: CreateBookingDto,
  ): Promise<BookingResponseDto> {
    const objectId = parseObjectId(showingId, 'showingId');

    const showing = await this.showingsService.findOne(showingId);

    // Validate that all requested seats exist.
    const availableCoordinates = new Set(
      showing.seats.map((seat) => `${seat.row}-${seat.seat}`),
    );

    for (const seat of dto.seats) {
      const key = `${seat.row}-${seat.seat}`;

      if (!availableCoordinates.has(key)) {
        throw new BadRequestException(
          `Seat ${seat.seat} in row ${seat.row} does not exist`,
        );
      }
    }

    const bookingId = new Types.ObjectId();

    const totalPrice = showing.price * dto.seats.length;

    const booking = {
      _id: bookingId,
      seats: dto.seats.map((seat) => ({
        row: seat.row,
        seat: seat.seat,
      })),
      totalPrice,
      createdAt: new Date(),
    };

    // All requested seats must be free.
    const filter = {
      _id: objectId,

      $and: dto.seats.map((seat) => ({
        seats: {
          $elemMatch: {
            row: seat.row,
            seat: seat.seat,
            bookingId: null,
          },
        },
      })),
    };

    // Update seats and add booking atomically.
    const update = {
      $set: {
        'seats.$[target].bookingId': bookingId,
      },

      $push: {
        bookings: booking,
      },
    };

    const options = {
      arrayFilters: [
        {
          $or: dto.seats.map((seat) => ({
            'target.row': seat.row,
            'target.seat': seat.seat,
          })),
        },
      ],
    };

    const result = await this.showingModel
      .updateOne(filter, update, options)
      .exec();

    if (result.matchedCount === 0) {
      throw new ConflictException(
        'One or more requested seats are already booked',
      );
    }

    return new BookingResponseDto(booking, objectId);
  }

  async findAll(): Promise<BookingResponseDto[]> {
    const showings = await this.showingModel
      .find({
        'bookings.0': { $exists: true },
      })
      .select('_id bookings')
      .exec();

    return showings.flatMap((showing) =>
      showing.bookings.map(
        (booking) => new BookingResponseDto(booking, showing._id),
      ),
    );
  }

  async findByShowing(showingId: string): Promise<BookingResponseDto[]> {
    const showing = await this.showingsService.findOne(showingId);

    return showing.bookings.map(
      (booking) => new BookingResponseDto(booking, showing._id),
    );
  }

  async getShowingSeats(showingId: string): Promise<ShowingSeatResponseDto[]> {
    const showing = await this.showingsService.findOne(showingId);

    return showing.seats.map((seat) => ({
      row: seat.row,
      seat: seat.seat,
      isBooked: seat.bookingId != null,
    }));
  }

  async remove(id: string): Promise<void> {
    const bookingId = parseObjectId(id, 'bookingId');

    // Release seats and remove booking atomically.
    const result = await this.showingModel
      .updateOne(
        {
          'bookings._id': bookingId,
        },
        {
          $set: {
            'seats.$[target].bookingId': null,
          },

          $pull: {
            bookings: {
              _id: bookingId,
            },
          },
        },
        {
          arrayFilters: [
            {
              'target.bookingId': bookingId,
            },
          ],
        },
      )
      .exec();

    if (result.matchedCount === 0) {
      throw new NotFoundException(`Booking with ID ${id} not found`);
    }
  }
}
