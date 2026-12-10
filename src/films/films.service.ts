import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { Film } from './schemas/film.schema';
import { Showing } from '../showings/schemas/showing.schema';
import { CreateFilmDto } from './dto/create-film.dto';
import { UpdateFilmDto } from './dto/update-film.dto';
import { FilmResponseDto } from './dto/film-response.dto';
import { parseObjectId } from '../common/utils/object-id.util';

@Injectable()
export class FilmsService {
  constructor(
    @InjectModel(Film.name)
    private readonly filmModel: Model<Film>,

    @InjectModel(Showing.name)
    private readonly showingModel: Model<Showing>,
  ) {}

  async create(dto: CreateFilmDto): Promise<FilmResponseDto> {
    const film = await this.filmModel.create(dto);

    return new FilmResponseDto(film);
  }

  async findAll(): Promise<FilmResponseDto[]> {
    const films = await this.filmModel.find().exec();

    return films.map((film) => new FilmResponseDto(film));
  }

  async findOne(id: string): Promise<FilmResponseDto> {
    const objectId = parseObjectId(id);

    const film = await this.filmModel.findById(objectId).exec();

    if (!film) {
      throw new NotFoundException(`Film with ID ${id} not found`);
    }

    return new FilmResponseDto(film);
  }

  async update(id: string, dto: UpdateFilmDto): Promise<FilmResponseDto> {
    const objectId = parseObjectId(id);

    const film = await this.filmModel
      .findByIdAndUpdate(
        objectId,
        { $set: dto },
        {
          returnDocument: 'after',
          runValidators: true,
        },
      )
      .exec();

    if (!film) {
      throw new NotFoundException(`Film with ID ${id} not found`);
    }

    return new FilmResponseDto(film);
  }

  async remove(id: string): Promise<void> {
    const objectId = parseObjectId(id);

    await this.findOne(id);

    const referenced = await this.showingModel.exists({
      film: objectId,
    });

    if (referenced) {
      throw new ConflictException('Film is used by a showing');
    }

    const result = await this.filmModel.deleteOne({ _id: objectId }).exec();

    if (result.deletedCount === 0) {
      throw new NotFoundException(`Film with ID ${id} not found`);
    }
  }
}
