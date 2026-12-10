import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
} from '@nestjs/common';

import {
  ApiTags,
  ApiOperation,
  ApiParam,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiBadRequestResponse,
  ApiNotFoundResponse,
  ApiConflictResponse,
  ApiNoContentResponse,
} from '@nestjs/swagger';

import { FilmsService } from './films.service';
import { CreateFilmDto } from './dto/create-film.dto';
import { UpdateFilmDto } from './dto/update-film.dto';
import { FilmResponseDto } from './dto/film-response.dto';

@ApiTags('Films')
@Controller('films')
export class FilmsController {
  constructor(private readonly filmsService: FilmsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a film' })
  @ApiCreatedResponse({ type: FilmResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid film data' })
  create(@Body() dto: CreateFilmDto) {
    return this.filmsService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all films' })
  @ApiOkResponse({
    type: FilmResponseDto,
    isArray: true,
  })
  findAll() {
    return this.filmsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a film by ID' })
  @ApiParam({
    name: 'id',
    description: 'MongoDB ObjectId',
    example: '507f1f77bcf86cd799439011',
  })
  @ApiOkResponse({ type: FilmResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid ObjectId' })
  @ApiNotFoundResponse({ description: 'Film not found' })
  findOne(@Param('id') id: string) {
    return this.filmsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a film' })
  @ApiParam({
    name: 'id',
    description: 'MongoDB ObjectId',
    example: '507f1f77bcf86cd799439011',
  })
  @ApiOkResponse({ type: FilmResponseDto })
  @ApiBadRequestResponse({
    description: 'Invalid ObjectId or film data',
  })
  @ApiNotFoundResponse({ description: 'Film not found' })
  update(@Param('id') id: string, @Body() dto: UpdateFilmDto) {
    return this.filmsService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Delete a film' })
  @ApiParam({
    name: 'id',
    description: 'MongoDB ObjectId',
    example: '507f1f77bcf86cd799439011',
  })
  @ApiNoContentResponse({ description: 'Film deleted' })
  @ApiBadRequestResponse({ description: 'Invalid ObjectId' })
  @ApiNotFoundResponse({ description: 'Film not found' })
  @ApiConflictResponse({
    description: 'Film is used by a showing',
  })
  async remove(@Param('id') id: string): Promise<void> {
    await this.filmsService.remove(id);
  }
}
