import { z } from 'zod';

export const tableSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  capacity: z.number().int().min(1, 'Capacity must be at least 1').max(20, 'Capacity cannot exceed 20'),
  status: z.enum(['Available', 'Reserved', 'Occupied', 'Cleaning', 'Inactive']),
  description: z.string().optional(),
  width: z.number().min(40).max(200),
  height: z.number().min(40).max(200),
  rotation: z.number().min(0).max(360)
});

export const structuralElementSchema = z.object({
  type: z.enum(['door', 'window', 'washroom', 'counter', 'kitchen', 'bar', 'divider']),
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
  width: z.number().min(20).max(300),
  height: z.number().min(20).max(300),
  rotation: z.number().min(0).max(360)
});

export const reservationSchema = z.object({
  guestName: z.string().min(2, 'Guest name must be at least 2 characters'),
  partySize: z.number().int().min(1, 'Party size must be at least 1').max(20, 'Party size cannot exceed 20'),
  startTime: z.string(),
  endTime: z.string(),
  notes: z.string().optional(),
  contactInfo: z.string().optional()
}).refine(data => {
  const start = new Date(data.startTime);
  const end = new Date(data.endTime);
  return end > start;
}, {
  message: 'End time must be after start time',
  path: ['endTime']
});

export type TableFormData = z.infer<typeof tableSchema>;
export type StructuralElementFormData = z.infer<typeof structuralElementSchema>;
export type ReservationFormData = z.infer<typeof reservationSchema>;