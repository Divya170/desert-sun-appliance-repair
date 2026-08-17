import { Column, Entity, PrimaryColumn, UpdateDateColumn } from 'typeorm';

@Entity('site_settings')
export class SiteSetting {
  @PrimaryColumn() key: string;
  @Column({ type: 'text', default: '' }) value: string;
  @Column({ default: '' }) label: string;
  @UpdateDateColumn() updatedAt: Date;
}
