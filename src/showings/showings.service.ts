
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { FilmsService } from '../films/films.service';
import { HallsService } from '../halls/halls.service';
import { CreateShowingDto } from './dto/create-showing.dto';

export interface Showing {
  id: string;
  filmId: string;
  hallId: string;
  startsAt: string;
  price: number;
}

@Injectable()
export class ShowingsService {
  private readonly showings: Showing[] = [];

  constructor(
    private readonly filmsService: FilmsService,
    private readonly hallsService: HallsService,
  ) {
    this.filmsService.setReferenceChecker(
      (id) => this.hasFilm(id),
    );

    this.hallsService.setReferenceChecker(
      (id) => this.hasHall(id),
    );
  }

  create(dto: CreateShowingDto): Showing {
    try {
      this.filmsService.findOne(dto.filmId);
    } catch {
      throw new BadRequestException(
        `Film with ID ${dto.filmId} not found`,
      );
    }

    try {
      this.hallsService.findOne(dto.hallId);
    } catch {
      throw new BadRequestException(
        `Hall with ID ${dto.hallId} not found`,
      );
    }

    const startsAtTime = Date.parse(dto.startsAt);

    if (
      !Number.isFinite(startsAtTime) ||
      startsAtTime <= Date.now()
    ) {
      throw new BadRequestException(
        'startsAt must be a valid future date',
      );
    }

    const showing: Showing = {
      id: randomUUID(),
      ...dto,
    };

    this.showings.push(showing);

    return showing;
  }

  findAll(filmId?: string, date?: string) {
    if (date) {
      const validFormat = /^\d{4}-\d{2}-\d{2}$/.test(date);
      const parsedDate = Date.parse(date);

      if (
        !validFormat ||
        !Number.isFinite(parsedDate) ||
        new Date(parsedDate).toISOString().slice(0, 10) !== date
      ) {
        throw new BadRequestException(
          'date must be a valid YYYY-MM-DD date',
        );
      }
    }

    return this.showings
      .filter(
        (showing) => !filmId || showing.filmId === filmId,
      )
      .filter(
        (showing) =>
          !date ||
          new Date(showing.startsAt)
            .toISOString()
            .slice(0, 10) === date,
      )
      .sort(
        (a, b) =>
          Date.parse(a.startsAt) - Date.parse(b.startsAt) ||
          a.id.localeCompare(b.id),
      )
      .map((showing) => this.toResponse(showing));
  }

  findOne(id: string): Showing {
    const showing = this.showings.find(
      (item) => item.id === id,
    );

    if (!showing) {
      throw new NotFoundException(
        `Showing with ID ${id} not found`,
      );
    }

    return showing;
  }

  findOneWithDetails(id: string) {
    return this.toResponse(this.findOne(id));
  }

  hasFilm(filmId: string): boolean {
    return this.showings.some(
      (showing) => showing.filmId === filmId,
    );
  }

  hasHall(hallId: string): boolean {
    return this.showings.some(
      (showing) => showing.hallId === hallId,
    );
  }

  private toResponse(showing: Showing) {
    const film = this.filmsService.findOne(showing.filmId);
    const hall = this.hallsService.findOne(showing.hallId);

    return {
      id: showing.id,
      film: film.title,
      hall: hall.name,
      startsAt: showing.startsAt,
      price: showing.price,
    };
  }
}

