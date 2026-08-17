import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { ServiceRequest } from './service-request.entity';

@Entity('request_photos')
export class RequestPhoto {
  @PrimaryGeneratedColumn() id: number;
  @Column() filename: string;
  @Column() originalName: string;
  @Column() mimeType: string;
  @Column({ default: 0 }) sizeBytes: number;
  @Column() url: string;
  @ManyToOne(() => ServiceRequest, (r) => r.photos, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'requestId' })
  request: ServiceRequest;
  @Column({ nullable: true }) requestId: number;
  @CreateDateColumn() createdAt: Date;
}
