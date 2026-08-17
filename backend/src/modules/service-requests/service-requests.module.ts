import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RequestPhoto } from '../../entities/request-photo.entity';
import { ServiceArea } from '../../entities/service-area.entity';
import { ServiceRequest } from '../../entities/service-request.entity';
import { AuthModule } from '../auth/auth.module';
import { ServiceRequestsController } from './service-requests.controller';
import { ServiceRequestsService } from './service-requests.service';

@Module({
  imports: [TypeOrmModule.forFeature([ServiceRequest, RequestPhoto, ServiceArea]), AuthModule],
  controllers: [ServiceRequestsController],
  providers: [ServiceRequestsService],
  exports: [ServiceRequestsService],
})
export class ServiceRequestsModule {}
