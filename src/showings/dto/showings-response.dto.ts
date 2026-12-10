import { ApiProperty } from '@nestjs/swagger';
import { Types } from 'mongoose';
import { ShowingDocument } from '../schemas/showing.schema';

export class CreatedShowingResponseDto {
  @ApiProperty({
    example: '507f1f77bcf86cd799439013',
  })
  id!: string;

  @ApiProperty({
    example: '507f1f77bcf86cd799439011',
  })
  filmId!: string;

  @ApiProperty({
    example: '507f1f77bcf86cd799439012',
  })
  hallId!: string;

  @ApiProperty({
    example: '2027-01-10T18:00:00.000Z',
  })
  startsAt!: string;

  @ApiProperty({ example: 12500 })
  price!: number;

  constructor(showing: ShowingDocument) {
    this.id = showing._id.toString();
    this.filmId = showing.film.toString();
    this.hallId = showing.hall.toString();
    this.startsAt = showing.startsAt.toISOString();
    this.price = showing.price;
  }
}

export interface PopulatedShowing {
  _id: Types.ObjectId;
  film: { title: string } | null;
  hall: { name: string } | null;
  startsAt: Date;
  price: number;
}

export class ShowingResponseDto {
  @ApiProperty({
    example: '507f1f77bcf86cd799439013',
  })
  id!: string;

  @ApiProperty({ example: 'Interstellar' })
  film!: string;

  @ApiProperty({ example: 'Main Hall' })
  hall!: string;

  @ApiProperty({
    example: '2027-01-10T18:00:00.000Z',
  })
  startsAt!: string;

  @ApiProperty({ example: 12500 })
  price!: number;

  constructor(showing: PopulatedShowing) {
    this.id = showing._id.toString();
    this.film = showing.film?.title ?? 'Unknown film';
    this.hall = showing.hall?.name ?? 'Unknown hall';
    this.startsAt = showing.startsAt.toISOString();
    this.price = showing.price;
  }
}

export class PaginatedShowingsResponseDto {
  @ApiProperty({
    type: ShowingResponseDto,
    isArray: true,
  })
  items!: ShowingResponseDto[];

  @ApiProperty({ example: 4 })
  total!: number;

  @ApiProperty({ example: 1 })
  page!: number;

  @ApiProperty({ example: 20 })
  limit!: number;
}
