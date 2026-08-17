import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, Repository } from 'typeorm';
import { ContactMessage } from '../../entities/contact-message.entity';

@Injectable()
export class ContactService {
  constructor(@InjectRepository(ContactMessage) private readonly repo: Repository<ContactMessage>) {}

  create(data: Partial<ContactMessage>) {
    return this.repo.save(this.repo.create({ ...data, status: 'unread' }));
  }

  async findAll(q: { search?: string; status?: string; page: number; limit: number }) {
    const qb = this.repo.createQueryBuilder('m');
    if (q.status && q.status !== 'all') qb.andWhere('m.status = :status', { status: q.status });
    if (q.search?.trim()) {
      const s = `%${q.search.trim().toLowerCase()}%`;
      qb.andWhere(
        new Brackets((w) => {
          w.where('LOWER(m.name) LIKE :s', { s })
            .orWhere('LOWER(m.contact) LIKE :s', { s })
            .orWhere('LOWER(m.message) LIKE :s', { s });
        }),
      );
    }
    qb.orderBy('m.createdAt', 'DESC').skip((q.page - 1) * q.limit).take(q.limit);
    const [items, total] = await qb.getManyAndCount();
    return { items, total, page: q.page, limit: q.limit, pages: Math.max(1, Math.ceil(total / q.limit)) };
  }

  async findOne(id: number) {
    const found = await this.repo.findOne({ where: { id } });
    if (!found) throw new NotFoundException('That message was not found.');
    return found;
  }

  async update(id: number, data: Partial<ContactMessage>) {
    const found = await this.findOne(id);
    Object.assign(found, data);
    return this.repo.save(found);
  }

  async remove(id: number) {
    const found = await this.findOne(id);
    await this.repo.remove(found);
    return { deleted: true, id };
  }

  countUnread() {
    return this.repo.count({ where: { status: 'unread' } });
  }
}
