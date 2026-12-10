import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

import { FilmsService } from './films/films.service';
import { HallsService } from './halls/halls.service';
import { ShowingsService } from './showings/showings.service';
import { BookingsService } from './bookings/bookings.service';

async function seed() {
  const app = await NestFactory.createApplicationContext(AppModule);

  try {
    const filmsService = app.get(FilmsService);
    const hallsService = app.get(HallsService);
    const showingsService = app.get(ShowingsService);
    const bookingsService = app.get(BookingsService);

    // Films
    const existingFilms = await filmsService.findAll();

    const film1 =
      existingFilms.find((film) => film.title === 'Interstellar') ??
      (await filmsService.create({
        title: 'Interstellar',
        durationMinutes: 169,
        releaseYear: 2014,
      }));

    const film2 =
      existingFilms.find((film) => film.title === 'Inception') ??
      (await filmsService.create({
        title: 'Inception',
        durationMinutes: 148,
        releaseYear: 2010,
      }));

    // Halls
    const existingHalls = await hallsService.findAll();

    const hall1 =
      existingHalls.find((hall) => hall.name === 'Main Hall') ??
      (await hallsService.create({
        name: 'Main Hall',
        rows: 3,
        seatsPerRow: 5,
      }));

    const hall2 =
      existingHalls.find((hall) => hall.name === 'Premium Hall') ??
      (await hallsService.create({
        name: 'Premium Hall',
        rows: 4,
        seatsPerRow: 8,
      }));

    // Showings
    const showingData = [
      {
        filmId: film1.id,
        hallId: hall1.id,
        startsAt: '2030-01-10T18:00:00.000Z',
        price: 12500,
      },
      {
        filmId: film2.id,
        hallId: hall2.id,
        startsAt: '2030-01-11T19:00:00.000Z',
        price: 15000,
      },
      {
        filmId: film1.id,
        hallId: hall2.id,
        startsAt: '2030-01-12T17:00:00.000Z',
        price: 15000,
      },
      {
        filmId: film2.id,
        hallId: hall1.id,
        startsAt: '2030-01-13T20:00:00.000Z',
        price: 12500,
      },
    ];

    const showingIds: string[] = [];

    for (const data of showingData) {
      const existing = await showingsService.findAll({
        filmId: data.filmId,
        date: data.startsAt.slice(0, 10),
        page: 1,
        limit: 100,
        sort: 'asc',
      });

      const hallName = data.hallId === hall1.id ? hall1.name : hall2.name;

      const found = existing.items.find(
        (showing) =>
          showing.startsAt === data.startsAt &&
          showing.hall === hallName &&
          showing.price === data.price,
      );

      if (found) {
        showingIds.push(found.id);
      } else {
        const showing = await showingsService.create(data);

        showingIds.push(showing.id);
      }
    }

    // Booking
    const firstShowingId = showingIds[0];

    const existingBookings =
      await bookingsService.findByShowing(firstShowingId);

    if (existingBookings.length === 0) {
      await bookingsService.create(firstShowingId, {
        seats: [
          { row: 1, seat: 1 },
          { row: 1, seat: 2 },
        ],
      });
    }

    // Summary
    const films = await filmsService.findAll();
    const halls = await hallsService.findAll();

    const showings = await showingsService.findAll({
      page: 1,
      limit: 100,
      sort: 'asc',
    });

    const bookings = await bookingsService.findAll();

    console.log('\nSeed completed successfully!');
    console.log(`Films: ${films.length}`);
    console.log(`Halls: ${halls.length}`);
    console.log(`Showings: ${showings.total}`);
    console.log(`Bookings: ${bookings.length}`);
  } finally {
    await app.close();
  }
}

seed().catch((error: unknown) => {
  console.error('Seed failed:', error);
  process.exitCode = 1;
});
