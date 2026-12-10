import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';

import {
  ApiTags,
  ApiOperation,
  ApiParam,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiBadRequestResponse,
  ApiNotFoundResponse,
} from '@nestjs/swagger';

import { ShowingsService } from './showings.service';
import { CreateShowingDto } from './dto/create-showing.dto';
import { ShowingsQueryDto } from './dto/showings-query.dto';

import {
  CreatedShowingResponseDto,
  ShowingResponseDto,
  PaginatedShowingsResponseDto,
} from './dto/showings-response.dto';

@ApiTags('Showings')
@Controller('showings')
export class ShowingsController {
  constructor(private readonly showingsService: ShowingsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a showing' })
  @ApiCreatedResponse({
    type: CreatedShowingResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'Invalid data, ObjectId, date or missing film/hall',
  })
  create(@Body() dto: CreateShowingDto) {
    return this.showingsService.create(dto);
  }

  @Get()
  @ApiOperation({
    summary: 'Get paginated showings',
  })
  @ApiOkResponse({
    type: PaginatedShowingsResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'Invalid query parameters',
  })
  findAll(@Query() query: ShowingsQueryDto) {
    return this.showingsService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get a showing by ID',
  })
  @ApiParam({
    name: 'id',
    description: 'MongoDB ObjectId',
    example: '507f1f77bcf86cd799439013',
  })
  @ApiOkResponse({
    type: ShowingResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'Invalid ObjectId',
  })
  @ApiNotFoundResponse({
    description: 'Showing not found',
  })
  findOne(@Param('id') id: string) {
    return this.showingsService.findOneWithDetails(id);
  }
}
