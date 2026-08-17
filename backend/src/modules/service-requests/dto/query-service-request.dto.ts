import { Transform } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { REQUEST_STATUSES, RequestStatus } from '../../../entities/service-request.entity';

export class QueryServiceRequestDto {
  @IsOptional() @IsString() search?: string;
  @IsOptional() @IsIn([...REQUEST_STATUSES, 'all']) status?: RequestStatus | 'all';
  @IsOptional() @IsString() appliance?: string;
  @IsOptional() @IsString() from?: string;
  @IsOptional() @IsString() to?: string;
  @IsOptional() @IsIn(['createdAt', 'name', 'status', 'preferredDate']) sortBy?: string;
  @IsOptional() @IsIn(['ASC', 'DESC']) sortDir?: 'ASC' | 'DESC';
  @Transform(({ value }) => parseInt(value, 10) || 1)
  @IsOptional() @IsInt() @Min(1) page?: number;
  @Transform(({ value }) => parseInt(value, 10) || 20)
  @IsOptional() @IsInt() @Min(1) @Max(100) limit?: number;
}
