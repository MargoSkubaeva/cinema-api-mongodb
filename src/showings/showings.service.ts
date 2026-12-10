import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { Showing } from './schemas/showing.schema';
import { FilmsService } from '../films/films.service';
import { HallsService } from '../halls/halls.service';

import { CreateShowingDto } from './dto/create-showing.dto';
import { ShowingsQueryDto } from './dto/showings-query.dto';

import {
  CreatedShowingResponseDto,
  ShowingResponseDto,
  PaginatedShowingsResponseDto,
} from './dto/showings-response.dto';

import { parseObjectId } from '../common/utils/object-id.util';

@Injectable()
export class ShowingsService {
  constructor(
    @InjectModel(Showing.name)
    private readonly showingModel: Model<Showing>,

    private readonly filmsService: FilmsService,
    private readonly hallsService: HallsService,
  ) {}

  async create(dto: CreateShowingDto): Promise<CreatedShowingResponseDto> {
    const filmId = parseObjectId(dto.filmId, 'filmId');
    const hallId = parseObjectId(dto.hallId, 'hallId');

    try {
      await this.filmsService.findOne(dto.filmId);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw new BadRequestException(`Film with ID ${dto.filmId} not found`);
      }

      throw error;
    }

    const hall = await this.hallsService
      .findOne(dto.hallId)
      .catch((error: unknown) => {
        if (error instanceof NotFoundException) {
          throw new BadRequestException(`Hall with ID ${dto.hallId} not found`);
        }

        throw error;
      });

    const startsAt = new Date(dto.startsAt);

    if (Number.isNaN(startsAt.getTime())) {
      throw new BadRequestException('startsAt must be a valid ISO 8601 date');
    }

    if (startsAt.getTime() <= Date.now()) {
      throw new BadRequestException('startsAt must be in the future');
    }

    const seats = this.hallsService.getSeats(hall).map((seat) => ({
      row: seat.row,
      seat: seat.seat,
      bookingId: null,
    }));

    const showing = await this.showingModel.create({
      film: filmId,
      hall: hallId,
      startsAt,
      price: dto.price,
      seats,
      bookings: [],
    });

    return new CreatedShowingResponseDto(showing);
  }

  async findAll(
    query: ShowingsQueryDto,
  ): Promise<PaginatedShowingsResponseDto> {
    const { filmId, date, page = 1, limit = 20, sort = 'asc' } = query;

    const filter: Record<string, unknown> = {};

    if (filmId !== undefined) {
      filter.film = parseObjectId(filmId, 'filmId');
    }

    if (date !== undefined) {
      const startOfDay = new Date(`${date}T00:00:00.000Z`);

      if (
        !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
        Number.isNaN(startOfDay.getTime()) ||
        startOfDay.toISOString().slice(0, 10) !== date
      ) {
        throw new BadRequestException(
          'date must be a valid date in YYYY-MM-DD format',
        );
      }

      const endOfDay = new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000);

      filter.startsAt = {
        $gte: startOfDay,
        $lt: endOfDay,
      };
    }

    const skip = (page - 1) * limit;

    if (!Number.isSafeInteger(skip)) {
      throw new BadRequestException('Pagination offset is too large');
    }

    const sortOrder = sort === 'desc' ? -1 : 1;

    const [showings, total] = await Promise.all([
      this.showingModel
        .find(filter)
        .select('-seats -bookings')
        .sort({
          startsAt: sortOrder,
          _id: 1,
        })
        .skip(skip)
        .limit(limit)
        .populate<{
          film: { title: string } | null;
          hall: { name: string } | null;
        }>([
          { path: 'film', select: 'title' },
          { path: 'hall', select: 'name' },
        ])
        .exec(),

      this.showingModel.countDocuments(filter).exec(),
    ]);

    return {
      items: showings.map((showing) => new ShowingResponseDto(showing)),
      total,
      page,
      limit,
    };
  }

  async findOne(id: string) {
    const objectId = parseObjectId(id);

    const showing = await this.showingModel.findById(objectId).exec();

    if (!showing) {
      throw new NotFoundException(`Showing with ID ${id} not found`);
    }

    return showing;
  }

  async findOneWithDetails(id: string): Promise<ShowingResponseDto> {
    const objectId = parseObjectId(id);

    const showing = await this.showingModel
      .findById(objectId)
      .select('-seats -bookings')
      .populate<{
        film: { title: string } | null;
        hall: { name: string } | null;
      }>([
        { path: 'film', select: 'title' },
        { path: 'hall', select: 'name' },
      ])
      .exec();

    if (!showing) {
      throw new NotFoundException(`Showing with ID ${id} not found`);
    }

    return new ShowingResponseDto(showing);
  }
}
