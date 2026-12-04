
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';

import { FilmsService } from './films.service';
import { CreateFilmDto } from './dto/create-film.dto';
import { UpdateFilmDto } from './dto/update-film.dto';

@ApiTags('Films')
@Controller('films')
export class FilmsController {
  constructor(
    private readonly filmsService: FilmsService,
  ) {}

  @Post()
  @ApiCreatedResponse({
    description: 'Film created successfully',
  })
  @ApiBadRequestResponse({
    description: 'Invalid film data',
  })
  create(@Body() dto: CreateFilmDto) {
    return this.filmsService.create(dto);
  }

  @Get()
  @ApiOkResponse({ description: 'List of films' })
  findAll() {
    return this.filmsService.findAll();
  }

  @Get(':id')
  @ApiOkResponse({ description: 'Film found' })
  @ApiNotFoundResponse({ description: 'Film not found' })
  findOne(@Param('id') id: string) {
    return this.filmsService.findOne(id);
  }

  @Patch(':id')
  @ApiOkResponse({ description: 'Film updated' })
  @ApiBadRequestResponse({
    description: 'Invalid update data',
  })
  @ApiNotFoundResponse({ description: 'Film not found' })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateFilmDto,
  ) {
    return this.filmsService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse({ description: 'Film deleted' })
  @ApiNotFoundResponse({ description: 'Film not found' })
  @ApiConflictResponse({
    description: 'Film is used by a showing',
  })
  async remove(@Param('id') id: string): Promise<void> {
    await this.filmsService.remove(id);
  }
}
