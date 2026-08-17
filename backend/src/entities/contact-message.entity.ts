import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

export type MessageStatus = 'unread' | 'read' | 'replied' | 'archived';
export const MESSAGE_STATUSES: MessageStatus[] = ['unread', 'read', 'replied', 'archived'];

@Entity('contact_messages')
export class ContactMessage {
  @PrimaryGeneratedColumn() id: number;
  @Column() name: string;
  /** Email or phone — the prototype accepts either in one field */
  @Column() contact: string;
  @Column({ type: 'text' }) message: string;
  @Column({ type: 'varchar', default: 'unread' }) status: MessageStatus;
  @CreateDateColumn() createdAt: Date;
  @UpdateDateColumn() updatedAt: Date;
}
