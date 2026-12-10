import { ApiProperty } from '@nestjs/swagger';
import { FilmDocument } from '../schemas/film.schema';

export class FilmResponseDto {
  @ApiProperty({
    example: '507f1f77bcf86cd799439011',
    description: 'MongoDB ObjectId as a string',
  })
  id!: string;

  @ApiProperty({ example: 'Interstellar' })
  title!: string;

  @ApiProperty({ example: 169 })
  durationMinutes!: number;

  @ApiProperty({ example: 2014 })
  releaseYear!: number;

  constructor(film: FilmDocument) {
    this.id = film._id.toString();
    this.title = film.title;
    this.durationMinutes = film.durationMinutes;
    this.releaseYear = film.releaseYear;
  }
}
