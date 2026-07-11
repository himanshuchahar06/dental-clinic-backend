"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.symptomSchema = exports.contactSchema = exports.appointmentSchema = exports.loginSchema = exports.registerSchema = void 0;
const zod_1 = require("zod");
exports.registerSchema = zod_1.z.object({
    body: zod_1.z.object({
        name: zod_1.z.string().min(2, 'Name must be at least 2 characters'),
        email: zod_1.z.string().email('Invalid email address'),
        password: zod_1.z.string().min(6, 'Password must be at least 6 characters'),
        phone: zod_1.z.string().optional(),
    }),
});
exports.loginSchema = zod_1.z.object({
    body: zod_1.z.object({
        email: zod_1.z.string().email('Invalid email address'),
        password: zod_1.z.string().min(1, 'Password is required'),
    }),
});
exports.appointmentSchema = zod_1.z.object({
    body: zod_1.z.object({
        doctorId: zod_1.z.string().uuid('Invalid doctor ID'),
        serviceId: zod_1.z.string().uuid('Invalid service ID'),
        dateTime: zod_1.z.string().datetime('Invalid date time ISO string'),
        notes: zod_1.z.string().max(500, 'Notes cannot exceed 500 characters').optional(),
    }),
});
exports.contactSchema = zod_1.z.object({
    body: zod_1.z.object({
        name: zod_1.z.string().min(2, 'Name must be at least 2 characters'),
        email: zod_1.z.string().email('Invalid email address'),
        phone: zod_1.z.string().optional(),
        message: zod_1.z.string().min(10, 'Message must be at least 10 characters'),
    }),
});
exports.symptomSchema = zod_1.z.object({
    body: zod_1.z.object({
        symptoms: zod_1.z.string().min(5, 'Describe your symptoms in more detail'),
    }),
});
