import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('time_slots')
export class TimeSlot {
  @PrimaryGeneratedColumn() id: number;
  @Column({ unique: true }) label: string;
  @Column({ default: 0 }) sortOrder: number;
  @Column({ default: true }) isActive: boolean;
  /** Max requests accepted per date for this window. 0 = unlimited */
  @Column({ default: 0 }) dailyCapacity: number;
}
