import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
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

import { HallsService } from './halls.service';
import { CreateHallDto } from './dto/create-hall.dto';

import {
  HallResponseDto,
  HallWithSeatsResponseDto,
} from './dto/hall-response.dto';

@ApiTags('Halls')
@Controller('halls')
export class HallsController {
  constructor(private readonly hallsService: HallsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a hall' })
  @ApiCreatedResponse({ type: HallResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid hall data' })
  @ApiConflictResponse({
    description: 'Hall name already exists',
  })
  create(@Body() dto: CreateHallDto) {
    return this.hallsService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all halls' })
  @ApiOkResponse({
    type: HallResponseDto,
    isArray: true,
  })
  findAll() {
    return this.hallsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a hall with its seats' })
  @ApiParam({
    name: 'id',
    description: 'MongoDB ObjectId',
    example: '507f1f77bcf86cd799439012',
  })
  @ApiOkResponse({ type: HallWithSeatsResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid ObjectId' })
  @ApiNotFoundResponse({ description: 'Hall not found' })
  findOne(@Param('id') id: string) {
    return this.hallsService.findOneWithSeats(id);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Delete a hall' })
  @ApiParam({
    name: 'id',
    description: 'MongoDB ObjectId',
    example: '507f1f77bcf86cd799439012',
  })
  @ApiNoContentResponse({ description: 'Hall deleted' })
  @ApiBadRequestResponse({ description: 'Invalid ObjectId' })
  @ApiNotFoundResponse({ description: 'Hall not found' })
  @ApiConflictResponse({
    description: 'Hall is used by a showing',
  })
  async remove(@Param('id') id: string): Promise<void> {
    await this.hallsService.remove(id);
  }
}
