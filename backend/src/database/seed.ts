import * as dotenv from 'dotenv';
dotenv.config();
import * as bcrypt from 'bcryptjs';
import { DataSource } from 'typeorm';
import { AdminUser } from '../entities/admin-user.entity';
import { Appliance } from '../entities/appliance.entity';
import { ContentBlock } from '../entities/content-block.entity';
import { Faq } from '../entities/faq.entity';
import { ServiceArea } from '../entities/service-area.entity';
import { SiteSetting } from '../entities/site-setting.entity';
import { Testimonial } from '../entities/testimonial.entity';
import { TimeSlot } from '../entities/time-slot.entity';
import { dbPath, ENTITIES } from './data-source';

const APPLIANCES = [
  {
    slug: 'refrigerator', name: 'Refrigerator', sortOrder: 1, isFeatured: true,
    photoCaption: 'photo — refrigerator repair · 5:4',
    description: "Cooling that isn't holding, ice maker and water line trouble, leaks, unusual noise, or a fridge that won't start.",
    shortDescription: "Cooling that isn't holding, water or ice maker trouble, leaks, or a fridge that won't start. Send a photo of the model plate and describe what you're seeing.",
  },
  {
    slug: 'washer', name: 'Washer', sortOrder: 2,
    photoCaption: 'photo — washer service · 5:4',
    description: "Drainage problems, spin cycle faults, leaks onto the floor, error codes, or a drum that won't turn.",
    shortDescription: "Drainage, spin cycle, leaks, error codes, or a drum that won't turn.",
  },
  {
    slug: 'dryer', name: 'Dryer', sortOrder: 3,
    photoCaption: 'photo — dryer service · 5:4',
    description: 'No heat, unusually long dry times, drum noise, or a cycle that stops partway through.',
    shortDescription: 'No heat, long dry times, drum noise, or a cycle that stops early.',
  },
  {
    slug: 'oven-range', name: 'Oven / Range', sortOrder: 4,
    photoCaption: 'photo — oven and range repair · 5:4',
    description: "Uneven heat, burners or elements that won't light, temperature drift, and door or seal problems.",
    shortDescription: "Uneven heat, burners that won't light, temperature drift, door and seal issues.",
  },
  {
    slug: 'dishwasher', name: 'Dishwasher', sortOrder: 5,
    photoCaption: 'photo — dishwasher repair · 5:4',
    description: 'Dishes coming out dirty, water not draining, leaks under the door, or a cycle that never completes.',
    shortDescription: "Poor cleaning, drainage, leaks, or a cycle that won't complete.",
  },
];

const FAQS = [
  { question: 'How do I schedule an appointment?', answer: 'Use the Schedule a Repair form. Give us the appliance details, your address, and a preferred date and window. We review the request and contact you to confirm the appointment.' },
  { question: 'What information should I provide?', answer: 'The appliance type, the brand if you know it, a short description of what the appliance is doing, your service address, and a photo if you can take one — the model plate is especially useful.' },
  { question: 'What appliances do you repair?', answer: 'Refrigerators, washers, dryers, ovens and ranges, and dishwashers. If you have another appliance, contact us and we will tell you whether we can help.' },
  { question: 'What service areas do you cover?', answer: 'Phoenix, Arizona. If you are just outside the city, get in touch and we will confirm.' },
  { question: 'Do you provide estimates?', answer: '[Estimate policy to be supplied by Desert Sun Appliance Repair.]' },
  { question: 'What happens during an appointment?', answer: 'We look at the appliance in your home, assess what is happening, and explain what we find before any repair work goes ahead.' },
  { question: 'Is repair work covered by a warranty?', answer: '[Warranty terms to be supplied by Desert Sun Appliance Repair.]' },
];

const AREAS = [
  { name: 'Phoenix, AZ', region: 'Arizona', description: 'Our primary service area.', zipPrefixes: '850,851,852,853', status: 'confirmed' as const, isPrimary: true, sortOrder: 1 },
  { name: '[Nearby location]', region: 'Arizona', description: '[To be confirmed by client]', zipPrefixes: '', status: 'pending' as const, sortOrder: 2 },
  { name: '[Nearby location]', region: 'Arizona', description: '[To be confirmed by client]', zipPrefixes: '', status: 'pending' as const, sortOrder: 3 },
];

const SLOTS = [
  { label: 'Morning preference', sortOrder: 1 },
  { label: 'Afternoon preference', sortOrder: 2 },
  { label: 'No preference', sortOrder: 3 },
];

const PROCESS = [
  { title: 'Tell us about the problem', body: 'Fill in the request form with the appliance, what it is doing, and a photo if you have one.', meta: '01' },
  { title: 'Choose your appointment', body: 'Pick the date and the window that suits you. We confirm the appointment with you directly.', meta: '02' },
  { title: 'Appliance assessment', body: 'We look at the appliance in your home and explain what we find before any work goes ahead.', meta: '03' },
  { title: 'Repair', body: "We carry out the repair once you've agreed how to proceed.", meta: '04' },
];

const VALUES = [
  { title: 'Clear communication', body: 'We explain what we find on the appliance before any repair work goes ahead.' },
  { title: 'Respect for your home', body: 'Work areas are protected and left clean.' },
  { title: 'Practical repair guidance', body: "If an appliance isn't worth repairing, we'll say so." },
];

const TECHNICIANS = [
  { title: '[Technician name]', body: '', meta: '[Role]' },
  { title: '[Technician name]', body: '', meta: '[Role]' },
  { title: '[Technician name]', body: '', meta: '[Role]' },
];

const HIGHLIGHTS = [
  { title: 'Local to Phoenix, AZ', body: 'Operated by Simon Caldwell' },
  { title: 'Five appliance categories', body: 'Plus other appliances on request' },
  { title: 'Request service online', body: 'Photos and details in one form' },
  { title: '[Verified service benefit]', body: '[Detail to be supplied by client]' },
];

const SETTINGS: Record<string, string> = {
  businessName: 'Desert Sun Appliance Repair',
  tagline: 'Reliable appliance repair in Phoenix.',
  heroSubtitle: 'Refrigerators, washers, dryers, ovens and dishwashers. Tell us what the appliance is doing, send a photo, and choose the appointment window that works for you.',
  owner: 'Simon Caldwell',
  city: 'Phoenix',
  state: 'Arizona',
  phone: '[Phone number]',
  email: '[Email address]',
  businessHours: '[Business hours]',
  addressLine: 'Phoenix, AZ',
  aboutStoryOne: '[Company story to be supplied by Desert Sun Appliance Repair — how the business started, what Simon set out to do, and how the service runs today.]',
  aboutStoryTwo: '[Second paragraph placeholder — milestones or background, once confirmed.]',
  technicianNote: '[Technician information to be supplied — names, photographs, and background.]',
  maxPhotos: '6',
};

async function run() {
  const ds = new DataSource({
    type: 'better-sqlite3',
    database: dbPath(),
    entities: ENTITIES,
    synchronize: true,
  });
  await ds.initialize();
  console.log('Seeding', dbPath());

  const appliances = ds.getRepository(Appliance);
  if ((await appliances.count()) === 0) {
    await appliances.save(APPLIANCES.map((a) => appliances.create(a)));
    console.log(`  appliances: ${APPLIANCES.length}`);
  }

  const faqs = ds.getRepository(Faq);
  if ((await faqs.count()) === 0) {
    await faqs.save(FAQS.map((f, i) => faqs.create({ ...f, sortOrder: i + 1 })));
    console.log(`  faqs: ${FAQS.length}`);
  }

  const areas = ds.getRepository(ServiceArea);
  if ((await areas.count()) === 0) {
    await areas.save(AREAS.map((a) => areas.create(a)));
    console.log(`  service areas: ${AREAS.length}`);
  }

  const slots = ds.getRepository(TimeSlot);
  if ((await slots.count()) === 0) {
    await slots.save(SLOTS.map((s) => slots.create(s)));
    console.log(`  time slots: ${SLOTS.length}`);
  }

  const testimonials = ds.getRepository(Testimonial);
  if ((await testimonials.count()) === 0) {
    await testimonials.save([1, 2, 3].map((i) =>
      testimonials.create({ quote: '[Verified customer review]', author: '[Customer name]', source: '[Source]', sortOrder: i }),
    ));
    console.log('  testimonials: 3');
  }

  const blocks = ds.getRepository(ContentBlock);
  if ((await blocks.count()) === 0) {
    const rows = [
      ...PROCESS.map((b, i) => ({ ...b, group: 'process' as const, sortOrder: i + 1 })),
      ...VALUES.map((b, i) => ({ ...b, group: 'values' as const, sortOrder: i + 1 })),
      ...TECHNICIANS.map((b, i) => ({ ...b, group: 'technicians' as const, sortOrder: i + 1 })),
      ...HIGHLIGHTS.map((b, i) => ({ ...b, group: 'highlights' as const, sortOrder: i + 1 })),
    ];
    await blocks.save(rows.map((r) => blocks.create(r)));
    console.log(`  content blocks: ${rows.length}`);
  }

  const settings = ds.getRepository(SiteSetting);
  for (const [key, value] of Object.entries(SETTINGS)) {
    if (!(await settings.findOne({ where: { key } }))) {
      await settings.save(settings.create({ key, value }));
    }
  }
  console.log(`  settings: ${Object.keys(SETTINGS).length}`);

  const admins = ds.getRepository(AdminUser);
  const email = (process.env.ADMIN_EMAIL || 'admin@desertsun.test').toLowerCase();
  if (!(await admins.findOne({ where: { email } }))) {
    const passwordHash = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'admin123', 10);
    await admins.save(admins.create({ email, passwordHash, name: 'Simon Caldwell' }));
    console.log(`  admin user: ${email}`);
  }

  await ds.destroy();
  console.log('Seed complete.');
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
