import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { RequestPhoto } from './request-photo.entity';

export type RequestStatus = 'new' | 'reviewing' | 'scheduled' | 'completed' | 'cancelled';
export const REQUEST_STATUSES: RequestStatus[] = ['new', 'reviewing', 'scheduled', 'completed', 'cancelled'];

/** Allowed forward/backward moves. Terminal states cannot be left. */
export const STATUS_TRANSITIONS: Record<RequestStatus, RequestStatus[]> = {
  new: ['reviewing', 'scheduled', 'cancelled'],
  reviewing: ['scheduled', 'cancelled', 'new'],
  scheduled: ['completed', 'cancelled', 'reviewing'],
  completed: [],
  cancelled: [],
};

@Entity('service_requests')
export class ServiceRequest {
  @PrimaryGeneratedColumn() id: number;
  /** Human friendly reference shown to the customer, e.g. DSR-2K4F7A */
  @Column({ unique: true }) reference: string;

  @Column() name: string;
  @Column() phone: string;
  @Column({ default: '' }) email: string;
  @Column() address: string;

  @Column() appliance: string;
  @Column({ default: '' }) brand: string;
  @Column({ type: 'text' }) problem: string;

  @Column({ type: 'varchar', nullable: true }) preferredDate: string | null;
  @Column({ default: '' }) preferredSlot: string;

  @Column({ type: 'varchar', default: 'new' }) status: RequestStatus;
  @Column({ type: 'text', default: '' }) internalNotes: string;
  @Column({ type: 'varchar', nullable: true }) scheduledDate: string | null;
  @Column({ default: '' }) scheduledSlot: string;

  @OneToMany(() => RequestPhoto, (p) => p.request, { cascade: true, eager: true })
  photos: RequestPhoto[];

  @CreateDateColumn() createdAt: Date;
  @UpdateDateColumn() updatedAt: Date;
}
