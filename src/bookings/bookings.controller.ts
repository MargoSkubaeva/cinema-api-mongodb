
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

import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';

@ApiTags('Bookings')
@Controller()
export class BookingsController {
  constructor(
    private readonly bookingsService: BookingsService,
  ) {}

  @Get('bookings')
  @ApiOkResponse({
    description: 'All bookings',
  })
  findAll() {
    return this.bookingsService.findAll();
  }

  @Post('showings/:id/bookings')
  @ApiCreatedResponse({
    description: 'Booking created',
  })
  @ApiBadRequestResponse({
    description: 'Invalid seats',
  })
  @ApiNotFoundResponse({
    description: 'Showing not found',
  })
  @ApiConflictResponse({
    description: 'Seats already booked',
  })
  create(
    @Param('id') showingId: string,
    @Body() dto: CreateBookingDto,
  ) {
    return this.bookingsService.create(showingId, dto);
  }

  @Get('showings/:id/bookings')
  @ApiOkResponse({
    description: 'Bookings for showing',
  })
  @ApiNotFoundResponse({
    description: 'Showing not found',
  })
  findByShowing(@Param('id') showingId: string) {
    return this.bookingsService.findByShowing(showingId);
  }

  @Get('showings/:id/seats')
  @ApiOkResponse({
    description: 'Seats with booking status',
  })
  @ApiNotFoundResponse({
    description: 'Showing not found',
  })
  getShowingSeats(@Param('id') showingId: string) {
    return this.bookingsService.getShowingSeats(showingId);
  }

  @Delete('bookings/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse({
    description: 'Booking cancelled',
  })
  @ApiNotFoundResponse({
    description: 'Booking not found',
  })
  async remove(@Param('id') id: string): Promise<void> {
    await this.bookingsService.remove(id);
  }
}
