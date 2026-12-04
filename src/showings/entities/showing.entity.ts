
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';

import { Film } from '../../films/entities/film.entity';
import { Hall } from '../../halls/entities/hall.entity';
import { Booking } from '../../bookings/entities/booking.entity';
import { BookingSeat } from '../../bookings/entities/booking-seat.entity';

@Entity('showings')
export class Showing {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'film_id', type: 'uuid' })
  filmId!: string;

  @Column({ name: 'hall_id', type: 'uuid' })
  hallId!: string;

  @Column({ name: 'starts_at', type: 'timestamptz' })
  startsAt!: Date;

  @Column({ type: 'integer' })
  price!: number;

  @ManyToOne(() => Film, (film) => film.showings, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'film_id' })
  film!: Film;

  @ManyToOne(() => Hall, (hall) => hall.showings, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'hall_id' })
  hall!: Hall;

  @OneToMany(() => Booking, (booking) => booking.showing)
  bookings!: Booking[];

  @OneToMany(() => BookingSeat, (bookingSeat) => bookingSeat.showing)
  bookingSeats!: BookingSeat[];
}
