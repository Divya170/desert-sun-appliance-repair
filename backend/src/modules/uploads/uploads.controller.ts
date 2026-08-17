import {
  BadRequestException,
  Controller,
  Delete,
  Param,
  ParseIntPipe,
  Post,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { InjectRepository } from '@nestjs/typeorm';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { IsNull, Repository } from 'typeorm';
import { RequestPhoto } from '../../entities/request-photo.entity';

const MAX_FILES = 6;
const MAX_SIZE = 8 * 1024 * 1024; // 8 MB per image
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/heic'];

@Controller('uploads')
export class UploadsController {
  constructor(@InjectRepository(RequestPhoto) private readonly photos: Repository<RequestPhoto>) {}

  @Post()
  @UseInterceptors(
    FilesInterceptor('files', MAX_FILES, {
      storage: diskStorage({
        destination: process.env.UPLOAD_DIR || './uploads',
        filename: (_req, file, cb) => {
          const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
          cb(null, `${unique}${extname(file.originalname).toLowerCase() || '.jpg'}`);
        },
      }),
      limits: { fileSize: MAX_SIZE, files: MAX_FILES },
      fileFilter: (_req, file, cb) => {
        if (!ALLOWED.includes(file.mimetype)) {
          return cb(new BadRequestException('Only image files can be attached.'), false);
        }
        cb(null, true);
      },
    }),
  )
  async upload(@UploadedFiles() files: Express.Multer.File[]) {
    if (!files?.length) throw new BadRequestException('Choose at least one photo.');
    const saved = await this.photos.save(
      files.map((f) =>
        this.photos.create({
          filename: f.filename,
          originalName: f.originalname,
          mimeType: f.mimetype,
          sizeBytes: f.size,
          url: `/uploads/${f.filename}`,
        }),
      ),
    );
    return saved.map((p) => ({ id: p.id, url: p.url, name: p.originalName, sizeKb: Math.round(p.sizeBytes / 1024) }));
  }

  /** Removing a photo before the request is submitted. */
  @Delete(':id')
  async remove(@Param('id', ParseIntPipe) id: number) {
    const photo = await this.photos.findOne({ where: { id, requestId: IsNull() } });
    if (!photo) throw new BadRequestException('That photo cannot be removed.');
    await this.photos.remove(photo);
    return { deleted: true, id };
  }
}
