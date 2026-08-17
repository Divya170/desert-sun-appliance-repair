import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RequestPhoto } from '../../entities/request-photo.entity';
import { UploadsController } from './uploads.controller';

@Module({ imports: [TypeOrmModule.forFeature([RequestPhoto])], controllers: [UploadsController] })
export class UploadsModule {}
