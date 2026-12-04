
import dataSource from './data-source';

import { Film } from '../films/entities/film.entity';
import { Hall } from '../halls/entities/hall.entity';
import { Showing } from '../showings/entities/showing.entity';
import { Booking } from '../bookings/entities/booking.entity';
import { BookingSeat } from '../bookings/entities/booking-seat.entity';

async function seed() {
  await dataSource.initialize();

  try {
    await dataSource.transaction(async (manager) => {
      const filmsRepository = manager.getRepository(Film);
      const hallsRepository = manager.getRepository(Hall);
      const showingsRepository = manager.getRepository(Showing);
      const bookingsRepository = manager.getRepository(Booking);
      const seatsRepository = manager.getRepository(BookingSeat);

      // Films

      let interstellar = await filmsRepository.findOneBy({
        title: 'Interstellar',
        releaseYear: 2014,
      });

      if (!interstellar) {
        interstellar = await filmsRepository.save(
          filmsRepository.create({
            title: 'Interstellar',
            durationMinutes: 169,
            releaseYear: 2014,
          }),
        );
      }

      let inception = await filmsRepository.findOneBy({
        title: 'Inception',
        releaseYear: 2010,
      });

      if (!inception) {
        inception = await filmsRepository.save(
          filmsRepository.create({
            title: 'Inception',
            durationMinutes: 148,
            releaseYear: 2010,
          }),
        );
      }

      // Halls

      let mainHall = await hallsRepository.findOneBy({
        name: 'Main Hall',
      });

      if (!mainHall) {
        mainHall = await hallsRepository.save(
          hallsRepository.create({
            name: 'Main Hall',
            rows: 3,
            seatsPerRow: 5,
          }),
        );
      }

      let premiumHall = await hallsRepository.findOneBy({
        name: 'Premium Hall',
      });

      if (!premiumHall) {
        premiumHall = await hallsRepository.save(
          hallsRepository.create({
            name: 'Premium Hall',
            rows: 4,
            seatsPerRow: 8,
          }),
        );
      }

      // Showings

      const showingData = [
        {
          filmId: interstellar.id,
          hallId: mainHall.id,
          startsAt: new Date('2027-01-10T18:00:00Z'),
          price: 12500,
        },
        {
          filmId: inception.id,
          hallId: premiumHall.id,
          startsAt: new Date('2027-01-11T19:00:00Z'),
          price: 18000,
        },
        {
          filmId: interstellar.id,
          hallId: premiumHall.id,
          startsAt: new Date('2027-01-12T17:00:00Z'),
          price: 15000,
        },
        {
          filmId: inception.id,
          hallId: mainHall.id,
          startsAt: new Date('2027-01-13T20:00:00Z'),
          price: 12000,
        },
      ];

      const showings: Showing[] = [];

      for (const data of showingData) {
        let showing = await showingsRepository.findOneBy({
          filmId: data.filmId,
          hallId: data.hallId,
          startsAt: data.startsAt,
        });

        if (!showing) {
          showing = await showingsRepository.save(
            showingsRepository.create(data),
          );
        }

        showings.push(showing);
      }

      // Booking

      const firstShowing = showings[0];

      const requestedSeats = [
        { row: 1, seat: 1 },
        { row: 1, seat: 2 },
      ];

      const existingSeats = await seatsRepository.find({
        where: requestedSeats.map((seat) => ({
          showingId: firstShowing.id,
          row: seat.row,
          seat: seat.seat,
        })),
      });

      if (existingSeats.length === 0) {
        if (mainHall.rows < 1 || mainHall.seatsPerRow < 2) {
          throw new Error('Main Hall does not have enough seats');
        }

        const booking = await bookingsRepository.save(
          bookingsRepository.create({
            showingId: firstShowing.id,
            totalPrice:
              firstShowing.price * requestedSeats.length,
          }),
        );

        await seatsRepository.insert(
          requestedSeats.map((seat) => ({
            bookingId: booking.id,
            showingId: firstShowing.id,
            row: seat.row,
            seat: seat.seat,
          })),
        );
      }

      console.log('Database seeded successfully');
    });

    console.log('Films:', await dataSource.getRepository(Film).count());
    console.log('Halls:', await dataSource.getRepository(Hall).count());
    console.log('Showings:', await dataSource.getRepository(Showing).count());
    console.log('Bookings:', await dataSource.getRepository(Booking).count());
    console.log('Booking seats:', await dataSource.getRepository(BookingSeat).count());
  } finally {
    await dataSource.destroy();
  }
}

seed().catch((error) => {
  console.error('Seed failed:', error);
  process.exitCode = 1;
});
