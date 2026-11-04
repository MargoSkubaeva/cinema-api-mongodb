
import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { CreateHallDto } from './dto/create-hall.dto';

export interface Hall {
  id: string;
  name: string;
  rows: number;
  seatsPerRow: number;
}

@Injectable()
export class HallsService {
  private readonly halls: Hall[] = [];

  private isReferenced: (id: string) => boolean = () => false;

  setReferenceChecker(checker: (id: string) => boolean): void {
    this.isReferenced = checker;
  }

  create(dto: CreateHallDto): Hall {
    const exists = this.halls.some(
      (hall) => hall.name === dto.name,
    );

    if (exists) {
      throw new ConflictException(
        'Hall with this name already exists',
      );
    }

    const hall: Hall = {
      id: randomUUID(),
      ...dto,
    };

    this.halls.push(hall);

    return hall;
  }

  findAll(): Hall[] {
    return this.halls;
  }

  findOne(id: string): Hall {
    const hall = this.halls.find((hall) => hall.id === id);

    if (!hall) {
      throw new NotFoundException(
        `Hall with ID ${id} not found`,
      );
    }

    return hall;
  }

  getSeats(hall: Hall) {
    const seats: { row: number; seat: number }[] = [];

    for (let row = 1; row <= hall.rows; row++) {
      for (let seat = 1; seat <= hall.seatsPerRow; seat++) {
        seats.push({ row, seat });
      }
    }

    return seats;
  }

    
  findOneWithSeats(id: string) {
    const hall = this.findOne(id);

    return {
      ...hall,
      seats: this.getSeats(hall),
    };
  }

  remove(id: string): void {
    const index = this.halls.findIndex(
      (hall) => hall.id === id,
    );

    if (index === -1) {
      throw new NotFoundException(
        `Hall with ID ${id} not found`,
      );
    }

    if (this.isReferenced(id)) {
      throw new ConflictException(
        'Hall is used by a showing',
      );
    }

    this.halls.splice(index, 1);
  }
}
