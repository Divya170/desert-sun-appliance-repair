import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Appliance } from '../../entities/appliance.entity';
import { ContentBlock } from '../../entities/content-block.entity';
import { Faq } from '../../entities/faq.entity';
import { ServiceArea } from '../../entities/service-area.entity';
import { SiteSetting } from '../../entities/site-setting.entity';
import { Testimonial } from '../../entities/testimonial.entity';
import { TimeSlot } from '../../entities/time-slot.entity';

@Injectable()
export class CatalogService {
  constructor(
    @InjectRepository(Appliance) private readonly appliances: Repository<Appliance>,
    @InjectRepository(Faq) private readonly faqs: Repository<Faq>,
    @InjectRepository(ServiceArea) private readonly areas: Repository<ServiceArea>,
    @InjectRepository(TimeSlot) private readonly slots: Repository<TimeSlot>,
    @InjectRepository(Testimonial) private readonly testimonials: Repository<Testimonial>,
    @InjectRepository(SiteSetting) private readonly settings: Repository<SiteSetting>,
    @InjectRepository(ContentBlock) private readonly blocks: Repository<ContentBlock>,
  ) {}

  // ---------- Appliances ----------
  async listAppliances(filter?: string, includeInactive = false) {
    const where: any = includeInactive ? {} : { isActive: true };
    if (filter && filter !== 'All') where.name = filter;
    return this.appliances.find({ where, order: { sortOrder: 'ASC', id: 'ASC' } });
  }

  async getAppliance(slug: string) {
    const found = await this.appliances.findOne({ where: { slug } });
    if (!found) throw new NotFoundException('That appliance category was not found.');
    return found;
  }

  async createAppliance(data: Partial<Appliance>) {
    if (!data.name?.trim()) throw new BadRequestException('A name is required.');
    const slug = (data.slug || data.name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    if (await this.appliances.findOne({ where: { slug } })) {
      throw new BadRequestException('An appliance with that name already exists.');
    }
    return this.appliances.save(this.appliances.create({ ...data, slug }));
  }

  async updateAppliance(id: number, data: Partial<Appliance>) {
    const found = await this.appliances.findOne({ where: { id } });
    if (!found) throw new NotFoundException('That appliance category was not found.');
    delete (data as any).id;
    Object.assign(found, data);
    return this.appliances.save(found);
  }

  async removeAppliance(id: number) {
    const found = await this.appliances.findOne({ where: { id } });
    if (!found) throw new NotFoundException('That appliance category was not found.');
    await this.appliances.remove(found);
    return { deleted: true, id };
  }

  // ---------- FAQs ----------
  listFaqs(includeInactive = false) {
    return this.faqs.find({
      where: includeInactive ? {} : { isActive: true },
      order: { sortOrder: 'ASC', id: 'ASC' },
    });
  }

  createFaq(data: Partial<Faq>) {
    if (!data.question?.trim() || !data.answer?.trim()) {
      throw new BadRequestException('A question and an answer are both required.');
    }
    return this.faqs.save(this.faqs.create(data));
  }

  async updateFaq(id: number, data: Partial<Faq>) {
    const found = await this.faqs.findOne({ where: { id } });
    if (!found) throw new NotFoundException('That question was not found.');
    delete (data as any).id;
    Object.assign(found, data);
    return this.faqs.save(found);
  }

  async removeFaq(id: number) {
    const found = await this.faqs.findOne({ where: { id } });
    if (!found) throw new NotFoundException('That question was not found.');
    await this.faqs.remove(found);
    return { deleted: true, id };
  }

  // ---------- Service areas ----------
  listAreas() {
    return this.areas.find({ order: { sortOrder: 'ASC', id: 'ASC' } });
  }

  /** Powers the "Do we cover your address?" checker. */
  async checkArea(query: string) {
    const q = (query || '').trim().toLowerCase();
    if (q.length < 2) {
      return { query: q, covered: null as boolean | null, message: '', area: null };
    }

    const all = await this.areas.find({ order: { sortOrder: 'ASC' } });
    const isZip = /^\d{3,5}$/.test(q);

    for (const area of all) {
      const nameHit =
        !isZip && (area.name.toLowerCase().includes(q) || q.includes(area.name.toLowerCase().split(',')[0].trim()));
      const zipHit =
        isZip &&
        area.zipPrefixes
          .split(',')
          .map((p) => p.trim())
          .filter(Boolean)
          .some((p) => q.startsWith(p));

      if (nameHit || zipHit) {
        if (area.status === 'confirmed') {
          return {
            query: q,
            covered: true,
            message: `${area.name} is a confirmed service area — you can schedule a repair now.`,
            area,
          };
        }
        return {
          query: q,
          covered: false,
          message: `${area.name} is not confirmed yet — contact us and we will let you know.`,
          area,
        };
      }
    }

    return {
      query: q,
      covered: false,
      message: 'That location is not on our confirmed list yet — contact us and we will let you know.',
      area: null,
    };
  }

  async createArea(data: Partial<ServiceArea>) {
    if (!data.name?.trim()) throw new BadRequestException('A name is required.');
    return this.areas.save(this.areas.create(data));
  }

  async updateArea(id: number, data: Partial<ServiceArea>) {
    const found = await this.areas.findOne({ where: { id } });
    if (!found) throw new NotFoundException('That service area was not found.');
    delete (data as any).id;
    Object.assign(found, data);
    return this.areas.save(found);
  }

  async removeArea(id: number) {
    const found = await this.areas.findOne({ where: { id } });
    if (!found) throw new NotFoundException('That service area was not found.');
    await this.areas.remove(found);
    return { deleted: true, id };
  }

  // ---------- Slots / testimonials / blocks ----------
  listSlots() {
    return this.slots.find({ where: { isActive: true }, order: { sortOrder: 'ASC' } });
  }

  listTestimonials() {
    return this.testimonials.find({ where: { isActive: true }, order: { sortOrder: 'ASC' } });
  }

  listBlocks(group?: string) {
    return this.blocks.find({
      where: group ? ({ group, isActive: true } as any) : ({ isActive: true } as any),
      order: { sortOrder: 'ASC' },
    });
  }

  // ---------- Settings ----------
  async getSettings(): Promise<Record<string, string>> {
    const rows = await this.settings.find();
    return rows.reduce((acc, r) => ({ ...acc, [r.key]: r.value }), {});
  }

  async updateSettings(patch: Record<string, string>) {
    for (const [key, value] of Object.entries(patch || {})) {
      const existing = await this.settings.findOne({ where: { key } });
      if (existing) {
        existing.value = String(value ?? '');
        await this.settings.save(existing);
      } else {
        await this.settings.save(this.settings.create({ key, value: String(value ?? '') }));
      }
    }
    return this.getSettings();
  }
}
