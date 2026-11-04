
import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { ShowingsService } from './showings.service';
import { CreateShowingDto } from './dto/create-showing.dto';

@ApiTags('Showings')
@Controller('showings')
export class ShowingsController {
  constructor(private readonly showingsService: ShowingsService) {}

  @Post()
  @ApiCreatedResponse({ description: 'Showing created' })
  @ApiBadRequestResponse({ description: 'Invalid showing data' })
  create(@Body() dto: CreateShowingDto) {
    return this.showingsService.create(dto);
  }

  @Get()
  @ApiQuery({ name: 'filmId', required: false })
  @ApiQuery({ name: 'date', required: false, example: '2026-12-20' })
  @ApiOkResponse({ description: 'Sorted showings' })
  @ApiBadRequestResponse({ description: 'Invalid date' })
  findAll(
    @Query('filmId') filmId?: string,
    @Query('date') date?: string,
  ) {
    return this.showingsService.findAll(filmId, date);
  }

  @Get(':id')
  @ApiOkResponse({ description: 'Showing details' })
  @ApiNotFoundResponse({ description: 'Showing not found' })
  findOne(@Param('id') id: string) {
    return this.showingsService.findOneWithDetails(id);
  }
}

