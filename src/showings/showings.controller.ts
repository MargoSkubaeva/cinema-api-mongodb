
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
import { ShowingsQueryDto } from './dto/showings-query.dto';
import {
  ShowingResponseDto,
  PaginatedShowingsResponseDto,
} from './dto/showings-response.dto';

@ApiTags('Showings')
@Controller('showings')
export class ShowingsController {
  constructor(
    private readonly showingsService: ShowingsService,
  ) {}

  @Post()
  @ApiCreatedResponse({
    description: 'Showing created',
  })
  @ApiBadRequestResponse({
    description: 'Invalid showing data',
  })
  create(@Body() dto: CreateShowingDto) {
    return this.showingsService.create(dto);
  }

  @Get()
  @ApiQuery({
    name: 'filmId',
    required: false,
    type: String,
  })
  @ApiQuery({
    name: 'date',
    required: false,
    example: '2026-12-20',
    description: 'Date in YYYY-MM-DD format (UTC)',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    schema: {
      type: 'integer',
      default: 1,
      minimum: 1,
    },
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    schema: {
      type: 'integer',
      default: 20,
      minimum: 1,
      maximum: 100,
    },
  })
  @ApiQuery({
    name: 'sort',
    required: false,
    enum: ['asc', 'desc'],
    schema: {
      default: 'asc',
    },
  })
  @ApiOkResponse({
    description: 'Paginated list of showings',
    type: PaginatedShowingsResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'Invalid query parameters',
  })
  findAll(@Query() query: ShowingsQueryDto) {
    return this.showingsService.findAll(query);
  }

  @Get(':id')
  @ApiOkResponse({
    description: 'Showing details',
    type: ShowingResponseDto,
  })
  @ApiNotFoundResponse({
    description: 'Showing not found',
  })
  findOne(@Param('id') id: string) {
    return this.showingsService.findOneWithDetails(id);
  }
}
