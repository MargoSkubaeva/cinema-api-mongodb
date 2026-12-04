
import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, QueryFailedError } from 'typeorm';
import { isUUID } from 'class-validator';

import { Film } from './entities/film.entity';
import { CreateFilmDto } from './dto/create-film.dto';
import { UpdateFilmDto } from './dto/update-film.dto';

@Injectable()
export class FilmsService {
  constructor(
    @InjectRepository(Film)
    private readonly filmsRepository: Repository<Film>,
  ) {}

  async create(dto: CreateFilmDto): Promise<Film> {
    const film = this.filmsRepository.create(dto);

    return this.filmsRepository.save(film);
  }

  async findAll(): Promise<Film[]> {
    return this.filmsRepository.find();
  }

  async findOne(id: string): Promise<Film> {
    if (!isUUID(id)) {
      throw new NotFoundException(
        `Film with ID ${id} not found`,
      );
    }

    const film = await this.filmsRepository.findOneBy({ id });

    if (!film) {
      throw new NotFoundException(
        `Film with ID ${id} not found`,
      );
    }

    return film;
  }

  async update(
    id: string,
    dto: UpdateFilmDto,
  ): Promise<Film> {
    const film = await this.findOne(id);

    this.filmsRepository.merge(film, dto);

    return this.filmsRepository.save(film);
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);

    try {
      const result = await this.filmsRepository.delete(id);

      if (result.affected === 0) {
        throw new NotFoundException(
          `Film with ID ${id} not found`,
        );
      }
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        error.driverError?.code === '23503'
      ) {
        throw new ConflictException(
          'Film is used by a showing',
        );
      }

      throw error;
    }
  }
}
