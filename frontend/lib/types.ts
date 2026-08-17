export type RequestStatus = 'new' | 'reviewing' | 'scheduled' | 'completed' | 'cancelled';
export type MessageStatus = 'unread' | 'read' | 'replied' | 'archived';

export interface Appliance {
  id: number; slug: string; name: string;
  description: string; shortDescription: string;
  photoCaption: string; sortOrder: number; isActive: boolean; isFeatured: boolean;
}
export interface Faq { id: number; question: string; answer: string; sortOrder: number; isActive: boolean; }
export interface ServiceArea {
  id: number; name: string; region: string; description: string;
  zipPrefixes: string; status: 'confirmed' | 'pending'; isPrimary: boolean; sortOrder: number;
}
export interface TimeSlot { id: number; label: string; sortOrder: number; isActive: boolean; }
export interface Testimonial { id: number; quote: string; author: string; source: string; }
export interface ContentBlock {
  id: number; group: 'process' | 'values' | 'technicians' | 'highlights';
  title: string; body: string; meta: string; sortOrder: number;
}
export interface RequestPhoto { id: number; url: string; originalName: string; sizeBytes: number; }
export interface ServiceRequest {
  id: number; reference: string; name: string; phone: string; email: string; address: string;
  appliance: string; brand: string; problem: string;
  preferredDate: string | null; preferredSlot: string;
  status: RequestStatus; internalNotes: string;
  scheduledDate: string | null; scheduledSlot: string;
  photos: RequestPhoto[]; createdAt: string; updatedAt: string;
}
export interface ContactMessage {
  id: number; name: string; contact: string; message: string;
  status: MessageStatus; createdAt: string;
}
export interface Paginated<T> { items: T[]; total: number; page: number; limit: number; pages: number; }
export interface AreaCheckResult {
  query: string; covered: boolean | null; message: string; area: ServiceArea | null;
}
export type Settings = Record<string, string>;

/** Error shape thrown by the API client; `errors` is keyed by form field. */
export class ApiError extends Error {
  status: number;
  errors?: Record<string, string>;
  constructor(message: string, status: number, errors?: Record<string, string>) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}
