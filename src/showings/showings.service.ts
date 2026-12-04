
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, QueryFailedError } from 'typeorm';
import { isUUID } from 'class-validator';

import { FilmsService } from '../films/films.service';
import { HallsService } from '../halls/halls.service';
import { Showing } from './entities/showing.entity';
import { CreateShowingDto } from './dto/create-showing.dto';
import { ShowingsQueryDto } from './dto/showings-query.dto';
import {
  ShowingResponseDto,
  PaginatedShowingsResponseDto,
} from './dto/showings-response.dto';

@Injectable()
export class ShowingsService {
  constructor(
    @InjectRepository(Showing)
    private readonly showingsRepository: Repository<Showing>,
    private readonly filmsService: FilmsService,
    private readonly hallsService: HallsService,
  ) {}

  async create(dto: CreateShowingDto): Promise<Showing> {
    try {
      await this.filmsService.findOne(dto.filmId);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw new BadRequestException(
          `Film with ID ${dto.filmId} not found`,
        );
      }

      throw error;
    }

    try {
      await this.hallsService.findOne(dto.hallId);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw new BadRequestException(
          `Hall with ID ${dto.hallId} not found`,
        );
      }

      throw error;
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

    const showing = this.showingsRepository.create({
      filmId: dto.filmId,
      hallId: dto.hallId,
      startsAt: new Date(startsAtTime),
      price: dto.price,
    });

    try {
      return await this.showingsRepository.save(showing);
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        error.driverError?.code === '23503'
      ) {
        throw new BadRequestException(
          'Referenced film or hall does not exist',
        );
      }

      throw error;
    }
  }

  async findAll(
    query: ShowingsQueryDto,
  ): Promise<PaginatedShowingsResponseDto> {
    const {
      filmId,
      date,
      page = 1,
      limit = 20,
      sort = 'asc',
    } = query;

    const qb = this.showingsRepository
      .createQueryBuilder('showing')
      .innerJoinAndSelect('showing.film', 'film')
      .innerJoinAndSelect('showing.hall', 'hall');

    if (filmId) {
      qb.andWhere('showing.filmId = :filmId', {
        filmId,
      });
    }

    if (date !== undefined) {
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

      const startOfDay = new Date(parsedDate);

      const endOfDay = new Date(
        startOfDay.getTime() + 24 * 60 * 60 * 1000,
      );

      qb.andWhere(
        'showing.startsAt >= :startOfDay AND showing.startsAt < :endOfDay',
        {
          startOfDay,
          endOfDay,
        },
      );
    }

    qb.orderBy(
      'showing.startsAt',
      sort === 'desc' ? 'DESC' : 'ASC',
    );

    qb.addOrderBy('showing.id', 'ASC');

    qb.skip((page - 1) * limit);
    qb.take(limit);

    const [showings, total] = await qb.getManyAndCount();

    return {
      items: showings.map((showing) =>
        this.toResponse(showing),
      ),
      total,
      page,
      limit,
    };
  }

  async findOne(id: string): Promise<Showing> {
    if (!isUUID(id)) {
      throw new NotFoundException(
        `Showing with ID ${id} not found`,
      );
    }

    const showing = await this.showingsRepository.findOne({
      where: { id },
      relations: {
        film: true,
        hall: true,
      },
    });

    if (!showing) {
      throw new NotFoundException(
        `Showing with ID ${id} not found`,
      );
    }

    return showing;
  }

  async findOneWithDetails(
    id: string,
  ): Promise<ShowingResponseDto> {
    const showing = await this.findOne(id);

    return this.toResponse(showing);
  }

  private toResponse(
    showing: Showing,
  ): ShowingResponseDto {
    return {
      id: showing.id,
      film: showing.film.title,
      hall: showing.hall.name,
      startsAt: showing.startsAt.toISOString(),
      price: showing.price,
    };
  }
}
