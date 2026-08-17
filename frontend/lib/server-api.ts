import { API_BASE } from './api';
import type { Appliance, ContentBlock, Faq, ServiceArea, Settings, Testimonial, TimeSlot } from './types';

/**
 * Server-side fetch helper used by React Server Components.
 * Falls back to an empty value if the API is unreachable, so a page
 * still renders its shell rather than crashing the whole route.
 */
async function safeGet<T>(path: string, fallback: T, revalidate = 60): Promise<T> {
  try {
    const res = await fetch(`${API_BASE}/api${path}`, { next: { revalidate } });
    if (!res.ok) return fallback;
    return (await res.json()) as T;
  } catch {
    return fallback;
  }
}

export const getAppliances = () => safeGet<Appliance[]>('/appliances', []);
export const getFaqs = () => safeGet<Faq[]>('/faqs', []);
export const getServiceAreas = () => safeGet<ServiceArea[]>('/service-areas', []);
export const getTimeSlots = () => safeGet<TimeSlot[]>('/time-slots', []);
export const getTestimonials = () => safeGet<Testimonial[]>('/testimonials', []);
export const getBlocks = (group: string) => safeGet<ContentBlock[]>(`/content-blocks?group=${group}`, []);
export const getSettings = () => safeGet<Settings>('/settings', {});
