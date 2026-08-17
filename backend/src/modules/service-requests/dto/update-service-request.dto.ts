import { IsIn, IsOptional, IsString, Matches, MaxLength } from 'class-validator';
import { REQUEST_STATUSES, RequestStatus } from '../../../entities/service-request.entity';

export class UpdateServiceRequestDto {
  @IsOptional() @IsIn(REQUEST_STATUSES, { message: 'Unknown status.' }) status?: RequestStatus;
  @IsOptional() @IsString() @MaxLength(4000) internalNotes?: string;
  @IsOptional() @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'Choose a valid date.' }) scheduledDate?: string;
  @IsOptional() @IsString() scheduledSlot?: string;
  @IsOptional() @IsString() @MaxLength(120) name?: string;
  @IsOptional() @IsString() @MaxLength(40) phone?: string;
  @IsOptional() @IsString() @MaxLength(255) address?: string;
  @IsOptional() @IsString() @MaxLength(80) brand?: string;
}
