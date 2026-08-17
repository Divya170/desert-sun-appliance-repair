import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

@Entity('appliances')
export class Appliance {
  @PrimaryGeneratedColumn() id: number;
  @Column({ unique: true }) slug: string;
  @Column() name: string;
  @Column({ type: 'text' }) description: string;
  @Column({ type: 'text', default: '' }) shortDescription: string;
  @Column({ default: '' }) photoCaption: string;
  @Column({ default: 0 }) sortOrder: number;
  @Column({ default: true }) isActive: boolean;
  @Column({ default: false }) isFeatured: boolean;
  @CreateDateColumn() createdAt: Date;
  @UpdateDateColumn() updatedAt: Date;
}
