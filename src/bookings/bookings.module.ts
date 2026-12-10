import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { BookingsController } from './bookings.controller';
import { BookingsService } from './bookings.service';

import { ShowingsModule } from '../showings/showings.module';

import { Showing, ShowingSchema } from '../showings/schemas/showing.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Showing.name,
        schema: ShowingSchema,
      },
    ]),
    ShowingsModule,
  ],
  controllers: [BookingsController],
  providers: [BookingsService],
  exports: [BookingsService],
})
export class BookingsModule {}
