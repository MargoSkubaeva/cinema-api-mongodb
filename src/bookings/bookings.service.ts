
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { ShowingsService } from '../showings/showings.service';
import { HallsService } from '../halls/halls.service';
import { CreateBookingDto, SeatDto } from './dto/create-booking.dto';

export interface Booking {
  id: string;
  showingId: string;
  seats: SeatDto[];
  totalPrice: number;
}

@Injectable()
export class BookingsService {
  private readonly bookings: Booking[] = [];

  constructor(
    private readonly showingsService: ShowingsService,
    private readonly hallsService: HallsService,
  ) {}

  create(showingId: string, dto: CreateBookingDto): Booking {
    const showing = this.showingsService.findOne(showingId);
    const hall = this.hallsService.findOne(showing.hallId);

    const requestedSeats = dto.seats;

    for (const seat of requestedSeats) {
      if (
        seat.row > hall.rows ||
        seat.seat > hall.seatsPerRow
      ) {
        throw new BadRequestException(
          `Seat row ${seat.row}, seat ${seat.seat} does not exist`,
        );
      }
    }

    const existingBookings = this.findByShowing(showingId);

    const occupiedSeats = new Set(
      existingBookings.flatMap((booking) =>
        booking.seats.map((seat) => `${seat.row}-${seat.seat}`),
      ),
    );

    for (const seat of requestedSeats) {
      if (occupiedSeats.has(`${seat.row}-${seat.seat}`)) {
        throw new ConflictException(
          `Seat row ${seat.row}, seat ${seat.seat} is already booked`,
        );
      }
    }

    const booking: Booking = {
      id: randomUUID(),
      showingId,
      seats: requestedSeats.map((seat) => ({ ...seat })),
      totalPrice: showing.price * requestedSeats.length,
    };

    this.bookings.push(booking);

    return booking;
  }

  findAll(): Booking[] {
    return this.bookings;
  }

  findByShowing(showingId: string): Booking[] {
    this.showingsService.findOne(showingId);

    return this.bookings.filter(
      (booking) => booking.showingId === showingId,
    );
  }

  getShowingSeats(showingId: string) {
    const showing = this.showingsService.findOne(showingId);
    const hall = this.hallsService.findOne(showing.hallId);

    const occupied = new Set(
      this.findByShowing(showingId).flatMap((booking) =>
        booking.seats.map((seat) => `${seat.row}-${seat.seat}`),
      ),
    );

    return this.hallsService.getSeats(hall).map((seat) => ({
      ...seat,
      isBooked: occupied.has(`${seat.row}-${seat.seat}`),
    }));
  }

  remove(id: string): void {
    const index = this.bookings.findIndex(
      (booking) => booking.id === id,
    );

    if (index === -1) {
      throw new NotFoundException(`Booking with ID ${id} not found`);
    }

    this.bookings.splice(index, 1);
  }
}
