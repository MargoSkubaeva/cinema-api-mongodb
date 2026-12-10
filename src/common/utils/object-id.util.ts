import { BadRequestException } from '@nestjs/common';
import { Types } from 'mongoose';

export function parseObjectId(
  id: string,
  field: string = 'id',
): Types.ObjectId {
  if (typeof id !== 'string' || !/^[a-fA-F0-9]{24}$/.test(id)) {
    throw new BadRequestException(
      `${field} must be a valid MongoDB ObjectId (24 hexadecimal characters)`,
    );
  }

  return new Types.ObjectId(id);
}
