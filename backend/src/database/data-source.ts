import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { join } from 'path';
import { AdminUser } from '../entities/admin-user.entity';
import { Appliance } from '../entities/appliance.entity';
import { ContactMessage } from '../entities/contact-message.entity';
import { ContentBlock } from '../entities/content-block.entity';
import { Faq } from '../entities/faq.entity';
import { RequestPhoto } from '../entities/request-photo.entity';
import { ServiceArea } from '../entities/service-area.entity';
import { ServiceRequest } from '../entities/service-request.entity';
import { SiteSetting } from '../entities/site-setting.entity';
import { Testimonial } from '../entities/testimonial.entity';
import { TimeSlot } from '../entities/time-slot.entity';

export const ENTITIES = [
  Appliance, Faq, ServiceArea, TimeSlot, Testimonial, SiteSetting,
  ContentBlock, ServiceRequest, RequestPhoto, ContactMessage, AdminUser,
];

export const dbPath = () =>
  process.env.DB_PATH
    ? join(process.cwd(), process.env.DB_PATH)
    : join(process.cwd(), '..', 'database', 'app.sqlite');

export const typeOrmConfig = (): TypeOrmModuleOptions => ({
  type: 'better-sqlite3',
  database: dbPath(),
  entities: ENTITIES,
  synchronize: true,
  logging: process.env.DB_LOGGING === 'true',
});
