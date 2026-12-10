import {
  ConflictException,
  Injectable,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';

import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { Hall } from './schemas/hall.schema';
import { Showing } from '../showings/schemas/showing.schema';
import { CreateHallDto } from './dto/create-hall.dto';

import {
  HallResponseDto,
  HallSeatResponseDto,
  HallWithSeatsResponseDto,
} from './dto/hall-response.dto';

import { parseObjectId } from '../common/utils/object-id.util';

@Injectable()
export class HallsService implements OnModuleInit {
  constructor(
    @InjectModel(Hall.name)
    private readonly hallModel: Model<Hall>,

    @InjectModel(Showing.name)
    private readonly showingModel: Model<Showing>,
  ) {}

  async onModuleInit(): Promise<void> {
    await this.hallModel.init();
  }

  async create(dto: CreateHallDto): Promise<HallResponseDto> {
    try {
      const hall = await this.hallModel.create(dto);

      return new HallResponseDto(hall);
    } catch (error: unknown) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 11000
      ) {
        throw new ConflictException('Hall with this name already exists');
      }

      throw error;
    }
  }

  async findAll(): Promise<HallResponseDto[]> {
    const halls = await this.hallModel.find().exec();

    return halls.map((hall) => new HallResponseDto(hall));
  }

  private async findDocument(id: string) {
    const objectId = parseObjectId(id);

    const hall = await this.hallModel.findById(objectId).exec();

    if (!hall) {
      throw new NotFoundException(`Hall with ID ${id} not found`);
    }

    return hall;
  }

  async findOne(id: string): Promise<HallResponseDto> {
    const hall = await this.findDocument(id);

    return new HallResponseDto(hall);
  }

  getSeats(hall: Pick<Hall, 'rows' | 'seatsPerRow'>): HallSeatResponseDto[] {
    const seats: HallSeatResponseDto[] = [];

    for (let row = 1; row <= hall.rows; row++) {
      for (let seat = 1; seat <= hall.seatsPerRow; seat++) {
        seats.push({ row, seat });
      }
    }

    return seats;
  }

  async findOneWithSeats(id: string): Promise<HallWithSeatsResponseDto> {
    const hall = await this.findDocument(id);

    return new HallWithSeatsResponseDto(hall, this.getSeats(hall));
  }

  async remove(id: string): Promise<void> {
    const objectId = parseObjectId(id);

    await this.findOne(id);

    const referenced = await this.showingModel.exists({
      hall: objectId,
    });

    if (referenced) {
      throw new ConflictException('Hall is used by a showing');
    }

    const result = await this.hallModel.deleteOne({ _id: objectId }).exec();

    if (result.deletedCount === 0) {
      throw new NotFoundException(`Hall with ID ${id} not found`);
    }
  }
}
