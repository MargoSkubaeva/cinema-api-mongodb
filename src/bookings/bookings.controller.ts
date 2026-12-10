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

import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';

import {
  BookingResponseDto,
  ShowingSeatResponseDto,
} from './dto/booking-response.dto';

@ApiTags('Bookings')
@Controller()
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Get('bookings')
  @ApiOperation({
    summary: 'Get all bookings',
  })
  @ApiOkResponse({
    type: BookingResponseDto,
    isArray: true,
  })
  findAll() {
    return this.bookingsService.findAll();
  }

  @Post('showings/:id/bookings')
  @ApiOperation({
    summary: 'Book seats atomically',
  })
  @ApiParam({
    name: 'id',
    description: 'Showing ObjectId',
    example: '507f1f77bcf86cd799439013',
  })
  @ApiCreatedResponse({
    type: BookingResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'Invalid ObjectId or seat data',
  })
  @ApiNotFoundResponse({
    description: 'Showing not found',
  })
  @ApiConflictResponse({
    description: 'One or more seats are already booked',
  })
  create(@Param('id') id: string, @Body() dto: CreateBookingDto) {
    return this.bookingsService.create(id, dto);
  }

  @Get('showings/:id/bookings')
  @ApiOperation({
    summary: 'Get bookings for a showing',
  })
  @ApiParam({
    name: 'id',
    description: 'Showing ObjectId',
    example: '507f1f77bcf86cd799439013',
  })
  @ApiOkResponse({
    type: BookingResponseDto,
    isArray: true,
  })
  @ApiBadRequestResponse({
    description: 'Invalid ObjectId',
  })
  @ApiNotFoundResponse({
    description: 'Showing not found',
  })
  findByShowing(@Param('id') id: string) {
    return this.bookingsService.findByShowing(id);
  }

  @Get('showings/:id/seats')
  @ApiOperation({
    summary: 'Get showing seats and booking status',
  })
  @ApiParam({
    name: 'id',
    description: 'Showing ObjectId',
    example: '507f1f77bcf86cd799439013',
  })
  @ApiOkResponse({
    type: ShowingSeatResponseDto,
    isArray: true,
  })
  @ApiBadRequestResponse({
    description: 'Invalid ObjectId',
  })
  @ApiNotFoundResponse({
    description: 'Showing not found',
  })
  getShowingSeats(@Param('id') id: string) {
    return this.bookingsService.getShowingSeats(id);
  }

  @Delete('bookings/:id')
  @HttpCode(204)
  @ApiOperation({
    summary: 'Cancel a booking atomically',
  })
  @ApiParam({
    name: 'id',
    description: 'Booking ObjectId',
    example: '507f1f77bcf86cd799439014',
  })
  @ApiNoContentResponse({
    description: 'Booking cancelled',
  })
  @ApiBadRequestResponse({
    description: 'Invalid ObjectId',
  })
  @ApiNotFoundResponse({
    description: 'Booking not found',
  })
  async remove(@Param('id') id: string): Promise<void> {
    await this.bookingsService.remove(id);
  }
}
