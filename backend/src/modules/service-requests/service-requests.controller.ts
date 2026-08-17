import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { AdminGuard } from '../auth/admin.guard';
import { CreateServiceRequestDto } from './dto/create-service-request.dto';
import { QueryServiceRequestDto } from './dto/query-service-request.dto';
import { UpdateServiceRequestDto } from './dto/update-service-request.dto';
import { ServiceRequestsService } from './service-requests.service';

@Controller('service-requests')
export class ServiceRequestsController {
  constructor(private readonly service: ServiceRequestsService) {}

  /** Public — the schedule form posts here. */
  @Post()
  create(@Body() dto: CreateServiceRequestDto) {
    return this.service.create(dto);
  }

  /** Public — customers look up their own request by reference. */
  @Get('lookup/:reference')
  lookup(@Param('reference') reference: string) {
    return this.service.findByReference(reference);
  }

  @Get()
  @UseGuards(AdminGuard)
  findAll(@Query() query: QueryServiceRequestDto) {
    return this.service.findAll(query);
  }

  @Get('stats')
  @UseGuards(AdminGuard)
  stats() {
    return this.service.stats();
  }

  @Get(':id')
  @UseGuards(AdminGuard)
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @UseGuards(AdminGuard)
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateServiceRequestDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(AdminGuard)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
