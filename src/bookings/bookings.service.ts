
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  InjectDataSource,
  InjectRepository,
} from '@nestjs/typeorm';
import {
  DataSource,
  Repository,
  QueryFailedError,
} from 'typeorm';
import { isUUID } from 'class-validator';

import { ShowingsService } from '../showings/showings.service';
import { HallsService } from '../halls/halls.service';
import { Showing } from '../showings/entities/showing.entity';
import { Booking } from './entities/booking.entity';
import { BookingSeat } from './entities/booking-seat.entity';
import {
  CreateBookingDto,
  SeatDto,
} from './dto/create-booking.dto';

export interface BookingResponse {
  id: string;
  showingId: string;
  seats: SeatDto[];
  totalPrice: number;
}

@Injectable()
export class BookingsService {
  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,

    @InjectRepository(Booking)
    private readonly bookingsRepository: Repository<Booking>,

    @InjectRepository(BookingSeat)
    private readonly bookingSeatsRepository: Repository<BookingSeat>,

    private readonly showingsService: ShowingsService,
    private readonly hallsService: HallsService,
  ) {}

  async create(
    showingId: string,
    dto: CreateBookingDto,
  ): Promise<BookingResponse> {
    if (!isUUID(showingId)) {
      throw new NotFoundException(
        `Showing with ID ${showingId} not found`,
      );
    }

    try {
      return await this.dataSource.transaction(
        async (manager) => {
          const showing = await manager.findOne(Showing, {
            where: { id: showingId },
            relations: {
              hall: true,
            },
          });

          if (!showing) {
            throw new NotFoundException(
              `Showing with ID ${showingId} not found`,
            );
          }

          const hall = showing.hall;
          const requestedSeats = dto.seats;

          for (const seat of requestedSeats) {
            if (
              seat.row < 1 ||
              seat.seat < 1 ||
              seat.row > hall.rows ||
              seat.seat > hall.seatsPerRow
            ) {
              throw new BadRequestException(
                `Seat row ${seat.row}, seat ${seat.seat} does not exist`,
              );
            }
          }

          const totalPrice =
            showing.price * requestedSeats.length;

          const booking = manager.create(Booking, {
            showingId,
            totalPrice,
          });

          const savedBooking = await manager.save(
            Booking,
            booking,
          );

          const bookingSeats = requestedSeats.map((seat) =>
            manager.create(BookingSeat, {
              bookingId: savedBooking.id,
              showingId,
              row: seat.row,
              seat: seat.seat,
            }),
          );

          await manager.insert(BookingSeat, bookingSeats);

          return {
            id: savedBooking.id,
            showingId: savedBooking.showingId,
            seats: requestedSeats.map((seat) => ({
              row: seat.row,
              seat: seat.seat,
            })),
            totalPrice: savedBooking.totalPrice,
          };
        },
      );
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        error.driverError?.code === '23505'
      ) {
        throw new ConflictException(
          'One or more requested seats are already booked',
        );
      }

      throw error;
    }
  }

  async findAll(): Promise<BookingResponse[]> {
    const bookings = await this.bookingsRepository.find({
      relations: {
        seats: true,
      },
      order: {
        createdAt: 'ASC',
        id: 'ASC',
      },
    });

    return bookings.map((booking) =>
      this.toResponse(booking),
    );
  }

  async findByShowing(
    showingId: string,
  ): Promise<BookingResponse[]> {
    await this.showingsService.findOne(showingId);

    const bookings = await this.bookingsRepository.find({
      where: { showingId },
      relations: {
        seats: true,
      },
      order: {
        createdAt: 'ASC',
        id: 'ASC',
      },
    });

    return bookings.map((booking) =>
      this.toResponse(booking),
    );
  }

  async getShowingSeats(showingId: string) {
    const showing =
      await this.showingsService.findOne(showingId);

    const hall = showing.hall;

    const bookedSeats =
      await this.bookingSeatsRepository.find({
        where: { showingId },
      });

    const occupied = new Set(
      bookedSeats.map(
        (seat) => `${seat.row}-${seat.seat}`,
      ),
    );

    return this.hallsService.getSeats(hall).map((seat) => ({
      ...seat,
      isBooked: occupied.has(`${seat.row}-${seat.seat}`),
    }));
  }

  async remove(id: string): Promise<void> {
    if (!isUUID(id)) {
      throw new NotFoundException(
        `Booking with ID ${id} not found`,
      );
    }

    const result = await this.bookingsRepository.delete(id);

    if (!result.affected) {
      throw new NotFoundException(
        `Booking with ID ${id} not found`,
      );
    }
  }

  private toResponse(booking: Booking): BookingResponse {
    return {
      id: booking.id,
      showingId: booking.showingId,
      seats: booking.seats.map((seat) => ({
        row: seat.row,
        seat: seat.seat,
      })),
      totalPrice: booking.totalPrice,
    };
  }
}
