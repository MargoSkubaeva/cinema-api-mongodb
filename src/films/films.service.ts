
import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { CreateFilmDto } from './dto/create-film.dto';
import { UpdateFilmDto } from './dto/update-film.dto';

export interface Film {
  id: string;
  title: string;
  durationMinutes: number;
  releaseYear: number;
}

@Injectable()
export class FilmsService {
  private readonly films: Film[] = [];

  private isReferenced: (id: string) => boolean = () => false;

  setReferenceChecker(checker: (id: string) => boolean): void {
    this.isReferenced = checker;
  }

  create(dto: CreateFilmDto): Film {
    const film: Film = {
      id: randomUUID(),
      ...dto,
    };

    this.films.push(film);
    return film;
  }

  findAll(): Film[] {
    return this.films;
  }

  findOne(id: string): Film {
    const film = this.films.find((film) => film.id === id);

    if (!film) {
      throw new NotFoundException(
        `Film with ID ${id} not found`,
      );
    }

    return film;
  }

  update(id: string, dto: UpdateFilmDto): Film {
    const film = this.findOne(id);

    Object.assign(film, dto);

    return film;
  }

  remove(id: string): void {
    const index = this.films.findIndex(
      (film) => film.id === id,
    );

    if (index === -1) {
      throw new NotFoundException(
        `Film with ID ${id} not found`,
      );
    }

    if (this.isReferenced(id)) {
      throw new ConflictException(
        'Film is used by a showing',
      );
    }

    this.films.splice(index, 1);
  }
}
