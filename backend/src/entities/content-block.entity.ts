import { Column, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

/** Generic repeatable content: process steps, values, technicians. */
export type BlockGroup = 'process' | 'values' | 'technicians' | 'highlights';

@Entity('content_blocks')
export class ContentBlock {
  @PrimaryGeneratedColumn() id: number;
  @Column({ type: 'varchar' }) group: BlockGroup;
  @Column() title: string;
  @Column({ type: 'text', default: '' }) body: string;
  @Column({ default: '' }) meta: string;
  @Column({ default: 0 }) sortOrder: number;
  @Column({ default: true }) isActive: boolean;
  @UpdateDateColumn() updatedAt: Date;
}
