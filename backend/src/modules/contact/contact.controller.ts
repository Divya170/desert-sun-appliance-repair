import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { Transform } from 'class-transformer';
import { IsIn, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { MESSAGE_STATUSES, MessageStatus } from '../../entities/contact-message.entity';
import { AdminGuard } from '../auth/admin.guard';
import { ContactService } from './contact.service';

const trim = ({ value }: any) => (typeof value === 'string' ? value.trim() : value);

export class CreateContactMessageDto {
  @Transform(trim) @IsString() @MinLength(1, { message: 'Enter your name.' }) @MaxLength(120) name: string;
  @Transform(trim) @IsString() @MinLength(1, { message: 'Enter an email address or phone number.' }) @MaxLength(160) contact: string;
  @Transform(trim) @IsString() @MinLength(5, { message: 'Tell us a little more about how we can help.' }) @MaxLength(4000) message: string;
}

export class UpdateContactMessageDto {
  @IsOptional() @IsIn(MESSAGE_STATUSES, { message: 'Unknown status.' }) status?: MessageStatus;
}

@Controller('contact-messages')
export class ContactController {
  constructor(private readonly service: ContactService) {}

  @Post()
  create(@Body() dto: CreateContactMessageDto) {
    return this.service.create(dto);
  }

  @Get() @UseGuards(AdminGuard)
  findAll(@Query('search') search?: string, @Query('status') status?: string, @Query('page') page?: string, @Query('limit') limit?: string) {
    return this.service.findAll({ search, status, page: Number(page) || 1, limit: Number(limit) || 20 });
  }

  @Get(':id') @UseGuards(AdminGuard)
  findOne(@Param('id', ParseIntPipe) id: number) { return this.service.findOne(id); }

  @Patch(':id') @UseGuards(AdminGuard)
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateContactMessageDto) { return this.service.update(id, dto); }

  @Delete(':id') @UseGuards(AdminGuard)
  remove(@Param('id', ParseIntPipe) id: number) { return this.service.remove(id); }
}
