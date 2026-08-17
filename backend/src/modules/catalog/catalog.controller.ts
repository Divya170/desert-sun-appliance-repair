import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { AdminGuard } from '../auth/admin.guard';
import { CatalogService } from './catalog.service';

@Controller()
export class CatalogController {
  constructor(private readonly service: CatalogService) {}

  // ----- Public reads -----
  @Get('appliances')
  appliances(@Query('filter') filter?: string, @Query('all') all?: string) {
    return this.service.listAppliances(filter, all === 'true');
  }

  @Get('appliances/:slug')
  appliance(@Param('slug') slug: string) {
    return this.service.getAppliance(slug);
  }

  @Get('faqs')
  faqs(@Query('all') all?: string) {
    return this.service.listFaqs(all === 'true');
  }

  @Get('service-areas')
  areas() {
    return this.service.listAreas();
  }

  @Get('service-areas/check')
  check(@Query('q') q: string) {
    return this.service.checkArea(q);
  }

  @Get('time-slots')
  slots() {
    return this.service.listSlots();
  }

  @Get('testimonials')
  testimonials() {
    return this.service.listTestimonials();
  }

  @Get('content-blocks')
  blocks(@Query('group') group?: string) {
    return this.service.listBlocks(group);
  }

  @Get('settings')
  settings() {
    return this.service.getSettings();
  }

  // ----- Admin writes -----
  @Post('appliances') @UseGuards(AdminGuard) createAppliance(@Body() b: any) { return this.service.createAppliance(b); }
  @Patch('appliances/:id') @UseGuards(AdminGuard) updateAppliance(@Param('id', ParseIntPipe) id: number, @Body() b: any) { return this.service.updateAppliance(id, b); }
  @Delete('appliances/:id') @UseGuards(AdminGuard) removeAppliance(@Param('id', ParseIntPipe) id: number) { return this.service.removeAppliance(id); }

  @Post('faqs') @UseGuards(AdminGuard) createFaq(@Body() b: any) { return this.service.createFaq(b); }
  @Patch('faqs/:id') @UseGuards(AdminGuard) updateFaq(@Param('id', ParseIntPipe) id: number, @Body() b: any) { return this.service.updateFaq(id, b); }
  @Delete('faqs/:id') @UseGuards(AdminGuard) removeFaq(@Param('id', ParseIntPipe) id: number) { return this.service.removeFaq(id); }

  @Post('service-areas') @UseGuards(AdminGuard) createArea(@Body() b: any) { return this.service.createArea(b); }
  @Patch('service-areas/:id') @UseGuards(AdminGuard) updateArea(@Param('id', ParseIntPipe) id: number, @Body() b: any) { return this.service.updateArea(id, b); }
  @Delete('service-areas/:id') @UseGuards(AdminGuard) removeArea(@Param('id', ParseIntPipe) id: number) { return this.service.removeArea(id); }

  @Patch('settings') @UseGuards(AdminGuard) updateSettings(@Body() b: any) { return this.service.updateSettings(b); }
}
