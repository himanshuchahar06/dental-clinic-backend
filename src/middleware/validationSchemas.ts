import { z } from 'zod';

export const registerSchema = z.object({
  body: z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Invalid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    phone: z.string().optional(),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(1, 'Password is required'),
  }),
});

export const appointmentSchema = z.object({
  body: z.object({
    doctorId: z.string().uuid('Invalid doctor ID'),
    serviceId: z.string().uuid('Invalid service ID'),
    dateTime: z.string().datetime('Invalid date time ISO string'),
    notes: z.string().max(500, 'Notes cannot exceed 500 characters').optional(),
  }),
});

export const contactSchema = z.object({
  body: z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Invalid email address'),
    phone: z.string().optional(),
    message: z.string().min(10, 'Message must be at least 10 characters'),
  }),
});

export const symptomSchema = z.object({
  body: z.object({
    symptoms: z.string().min(5, 'Describe your symptoms in more detail'),
  }),
});
