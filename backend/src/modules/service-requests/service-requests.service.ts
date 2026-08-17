import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, In, Repository } from 'typeorm';
import { RequestPhoto } from '../../entities/request-photo.entity';
import { ServiceArea } from '../../entities/service-area.entity';
import { ServiceRequest, STATUS_TRANSITIONS, RequestStatus } from '../../entities/service-request.entity';
import { CreateServiceRequestDto } from './dto/create-service-request.dto';
import { QueryServiceRequestDto } from './dto/query-service-request.dto';
import { UpdateServiceRequestDto } from './dto/update-service-request.dto';

const MAX_PHOTOS = 6;

@Injectable()
export class ServiceRequestsService {
  constructor(
    @InjectRepository(ServiceRequest) private readonly repo: Repository<ServiceRequest>,
    @InjectRepository(RequestPhoto) private readonly photos: Repository<RequestPhoto>,
    @InjectRepository(ServiceArea) private readonly areas: Repository<ServiceArea>,
  ) {}

  private makeReference(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let out = '';
    for (let i = 0; i < 6; i++) out += chars[Math.floor(Math.random() * chars.length)];
    return `DSR-${out}`;
  }

  private async uniqueReference(): Promise<string> {
    for (let i = 0; i < 10; i++) {
      const ref = this.makeReference();
      if (!(await this.repo.findOne({ where: { reference: ref } }))) return ref;
    }
    return `DSR-${Date.now().toString(36).toUpperCase()}`;
  }

  async create(dto: CreateServiceRequestDto): Promise<ServiceRequest> {
    // Business rule: a preferred date cannot be in the past.
    if (dto.preferredDate) {
      const today = new Date().toISOString().slice(0, 10);
      if (dto.preferredDate < today) {
        throw new BadRequestException({
          message: 'Validation failed',
          errors: { preferredDate: 'Choose a date that is not in the past.' },
        });
      }
    }

    const entity = this.repo.create({
      reference: await this.uniqueReference(),
      name: dto.name,
      phone: dto.phone,
      email: dto.email || '',
      address: dto.address,
      appliance: dto.appliance,
      brand: dto.brand || '',
      problem: dto.problem,
      preferredDate: dto.preferredDate || null,
      preferredSlot: dto.preferredSlot || '',
      status: 'new',
    });

    const saved = await this.repo.save(entity);

    // Attach any photos uploaded ahead of submit.
    if (dto.photoIds?.length) {
      const ids = dto.photoIds.slice(0, MAX_PHOTOS);
      const orphans = await this.photos.find({ where: { id: In(ids) } });
      const unattached = orphans.filter((p) => !p.requestId);
      if (unattached.length) {
        await this.photos.update(
          { id: In(unattached.map((p) => p.id)) },
          { requestId: saved.id },
        );
      }
    }

    return this.findOne(saved.id);
  }

  async findAll(q: QueryServiceRequestDto) {
    const page = q.page || 1;
    const limit = q.limit || 20;
    const qb = this.repo.createQueryBuilder('r').leftJoinAndSelect('r.photos', 'photo');

    if (q.status && q.status !== 'all') qb.andWhere('r.status = :status', { status: q.status });
    if (q.appliance && q.appliance !== 'All') qb.andWhere('r.appliance = :appliance', { appliance: q.appliance });
    if (q.from) qb.andWhere('date(r.createdAt) >= date(:from)', { from: q.from });
    if (q.to) qb.andWhere('date(r.createdAt) <= date(:to)', { to: q.to });

    if (q.search?.trim()) {
      const s = `%${q.search.trim().toLowerCase()}%`;
      qb.andWhere(
        new Brackets((w) => {
          w.where('LOWER(r.name) LIKE :s', { s })
            .orWhere('LOWER(r.phone) LIKE :s', { s })
            .orWhere('LOWER(r.email) LIKE :s', { s })
            .orWhere('LOWER(r.address) LIKE :s', { s })
            .orWhere('LOWER(r.reference) LIKE :s', { s })
            .orWhere('LOWER(r.problem) LIKE :s', { s })
            .orWhere('LOWER(r.brand) LIKE :s', { s });
        }),
      );
    }

    const sortBy = q.sortBy || 'createdAt';
    qb.orderBy(`r.${sortBy}`, q.sortDir || 'DESC');
    qb.skip((page - 1) * limit).take(limit);

    const [items, total] = await qb.getManyAndCount();
    return { items, total, page, limit, pages: Math.max(1, Math.ceil(total / limit)) };
  }

  async findOne(id: number): Promise<ServiceRequest> {
    const found = await this.repo.findOne({ where: { id } });
    if (!found) throw new NotFoundException(`Request ${id} was not found.`);
    return found;
  }

  async findByReference(reference: string): Promise<ServiceRequest> {
    const found = await this.repo.findOne({ where: { reference: reference.toUpperCase() } });
    if (!found) throw new NotFoundException('No request matches that reference.');
    return found;
  }

  async update(id: number, dto: UpdateServiceRequestDto): Promise<ServiceRequest> {
    const req = await this.findOne(id);

    if (dto.status && dto.status !== req.status) {
      const allowed = STATUS_TRANSITIONS[req.status] || [];
      if (!allowed.includes(dto.status)) {
        throw new BadRequestException(
          `A ${req.status} request cannot move to ${dto.status}.` +
            (allowed.length ? ` Allowed: ${allowed.join(', ')}.` : ' It is already closed.'),
        );
      }
      // Scheduling requires a date to be set, either now or already present.
      if (dto.status === 'scheduled') {
        const date = dto.scheduledDate ?? req.scheduledDate ?? req.preferredDate;
        if (!date) throw new BadRequestException('Set a scheduled date before marking the request scheduled.');
        req.scheduledDate = date;
        req.scheduledSlot = dto.scheduledSlot ?? req.scheduledSlot ?? req.preferredSlot;
      }
    }

    Object.assign(req, {
      status: dto.status ?? req.status,
      internalNotes: dto.internalNotes ?? req.internalNotes,
      scheduledDate: dto.scheduledDate ?? req.scheduledDate,
      scheduledSlot: dto.scheduledSlot ?? req.scheduledSlot,
      name: dto.name ?? req.name,
      phone: dto.phone ?? req.phone,
      address: dto.address ?? req.address,
      brand: dto.brand ?? req.brand,
    });

    await this.repo.save(req);
    return this.findOne(id);
  }

  async remove(id: number): Promise<{ deleted: true; id: number }> {
    const req = await this.findOne(id);
    await this.repo.remove(req);
    return { deleted: true, id };
  }

  async stats() {
    const rows = await this.repo
      .createQueryBuilder('r')
      .select('r.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .groupBy('r.status')
      .getRawMany();

    const byStatus: Record<string, number> = { new: 0, reviewing: 0, scheduled: 0, completed: 0, cancelled: 0 };
    rows.forEach((r) => (byStatus[r.status] = Number(r.count)));

    const byAppliance = await this.repo
      .createQueryBuilder('r')
      .select('r.appliance', 'appliance')
      .addSelect('COUNT(*)', 'count')
      .groupBy('r.appliance')
      .orderBy('count', 'DESC')
      .getRawMany();

    const total = Object.values(byStatus).reduce((a, b) => a + b, 0);
    const messages = 0;
    return { total, byStatus, byAppliance: byAppliance.map((a) => ({ ...a, count: Number(a.count) })), messages };
  }
}
