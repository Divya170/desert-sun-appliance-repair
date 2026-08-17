import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

export type AreaStatus = 'confirmed' | 'pending';

@Entity('service_areas')
export class ServiceArea {
  @PrimaryGeneratedColumn() id: number;
  @Column() name: string;
  @Column({ default: '' }) region: string;
  @Column({ type: 'text', default: '' }) description: string;
  /** Comma separated ZIP prefixes, e.g. "850,851,852" */
  @Column({ default: '' }) zipPrefixes: string;
  @Column({ type: 'varchar', default: 'pending' }) status: AreaStatus;
  @Column({ default: false }) isPrimary: boolean;
  @Column({ default: 0 }) sortOrder: number;
  @CreateDateColumn() createdAt: Date;
  @UpdateDateColumn() updatedAt: Date;
}
