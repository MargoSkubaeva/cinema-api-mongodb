
import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, QueryFailedError } from 'typeorm';
import { isUUID } from 'class-validator';

import { Hall } from './entities/hall.entity';
import { CreateHallDto } from './dto/create-hall.dto';

@Injectable()
export class HallsService {
  constructor(
    @InjectRepository(Hall)
    private readonly hallsRepository: Repository<Hall>,
  ) {}

  async create(dto: CreateHallDto): Promise<Hall> {
    const hall = this.hallsRepository.create(dto);

    try {
      return await this.hallsRepository.save(hall);
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        error.driverError?.code === '23505'
      ) {
        throw new ConflictException(
          'Hall with this name already exists',
        );
      }

      throw error;
    }
  }

  async findAll(): Promise<Hall[]> {
    return this.hallsRepository.find();
  }

  async findOne(id: string): Promise<Hall> {
    if (!isUUID(id)) {
      throw new NotFoundException(
        `Hall with ID ${id} not found`,
      );
    }

    const hall = await this.hallsRepository.findOneBy({ id });

    if (!hall) {
      throw new NotFoundException(
        `Hall with ID ${id} not found`,
      );
    }

    return hall;
  }

  getSeats(hall: Hall): { row: number; seat: number }[] {
    const seats: { row: number; seat: number }[] = [];

    for (let row = 1; row <= hall.rows; row++) {
      for (let seat = 1; seat <= hall.seatsPerRow; seat++) {
        seats.push({ row, seat });
      }
    }

    return seats;
  }

  async findOneWithSeats(id: string) {
    const hall = await this.findOne(id);

    return {
      ...hall,
      seats: this.getSeats(hall),
    };
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);

    try {
      const result = await this.hallsRepository.delete(id);

      if (result.affected === 0) {
        throw new NotFoundException(
          `Hall with ID ${id} not found`,
        );
      }
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        error.driverError?.code === '23503'
      ) {
        throw new ConflictException(
          'Hall is used by a showing',
        );
      }

      throw error;
    }
  }
}
