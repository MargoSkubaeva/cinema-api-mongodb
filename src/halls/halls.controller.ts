
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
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

import { HallsService } from './halls.service';
import { CreateHallDto } from './dto/create-hall.dto';

@ApiTags('Halls')
@Controller('halls')
export class HallsController {
  constructor(
    private readonly hallsService: HallsService,
  ) {}

  @Post()
  @ApiCreatedResponse({
    description: 'Hall created successfully',
  })
  @ApiBadRequestResponse({
    description: 'Invalid hall data',
  })
  @ApiConflictResponse({
    description: 'Hall name already exists',
  })
  create(@Body() dto: CreateHallDto) {
    return this.hallsService.create(dto);
  }

  @Get()
  @ApiOkResponse({
    description: 'List of halls',
  })
  findAll() {
    return this.hallsService.findAll();
  }

  @Get(':id')
  @ApiOkResponse({
    description: 'Hall with seats',
  })
  @ApiNotFoundResponse({
    description: 'Hall not found',
  })
  findOne(@Param('id') id: string) {
    return this.hallsService.findOneWithSeats(id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse({
    description: 'Hall deleted',
  })
  @ApiNotFoundResponse({
    description: 'Hall not found',
  })
  @ApiConflictResponse({
    description: 'Hall is used by a showing',
  })
  async remove(@Param('id') id: string): Promise<void> {
    await this.hallsService.remove(id);
  }
}
