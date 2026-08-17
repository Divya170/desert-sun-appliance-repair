import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Appliance } from '../../entities/appliance.entity';
import { ContentBlock } from '../../entities/content-block.entity';
import { Faq } from '../../entities/faq.entity';
import { ServiceArea } from '../../entities/service-area.entity';
import { SiteSetting } from '../../entities/site-setting.entity';
import { Testimonial } from '../../entities/testimonial.entity';
import { TimeSlot } from '../../entities/time-slot.entity';
import { AuthModule } from '../auth/auth.module';
import { CatalogController } from './catalog.controller';
import { CatalogService } from './catalog.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Appliance, Faq, ServiceArea, TimeSlot, Testimonial, SiteSetting, ContentBlock]),
    AuthModule,
  ],
  controllers: [CatalogController],
  providers: [CatalogService],
})
export class CatalogModule {}
