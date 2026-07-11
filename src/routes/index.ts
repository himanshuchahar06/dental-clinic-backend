import { Router } from 'express';
import { authenticate, authorizeAdmin } from '../middleware/auth';
import { validate } from '../middleware/validate';
import {
  registerPatient,
  loginPatient,
  loginAdmin,
  getProfile
} from '../controllers/authController';
import {
  createAppointment,
  getAppointments,
  updateAppointmentStatus
} from '../controllers/appointmentController';
import { getDashboardAnalytics } from '../controllers/adminController';
import {
  getDoctors,
  createDoctor,
  deleteDoctor
} from '../controllers/doctorController';
import {
  getServices,
  createService,
  deleteService
} from '../controllers/serviceController';
import {
  getBlogs,
  getBlogBySlug,
  createBlog,
  deleteBlog
} from '../controllers/blogController';
import {
  getTestimonials,
  getAllTestimonialsAdmin,
  createTestimonial,
  approveTestimonial,
  deleteTestimonial,
  getGalleryItems,
  createGalleryItem,
  deleteGalleryItem,
  submitContactMessage,
  getContactMessages,
  updateContactStatus,
  analyzeSymptoms
} from '../controllers/contentController';
import {
  registerSchema,
  loginSchema,
  appointmentSchema,
  contactSchema,
  symptomSchema
} from '../middleware/validationSchemas';

const router = Router();

// --- Authentication ---
router.post('/auth/register', validate(registerSchema), registerPatient);
router.post('/auth/login', validate(loginSchema), loginPatient);
router.post('/auth/admin/login', validate(loginSchema), loginAdmin);
router.get('/auth/profile', authenticate, getProfile);

// --- Appointments ---
router.post('/appointments', authenticate, validate(appointmentSchema), createAppointment);
router.get('/appointments', authenticate, getAppointments);
router.patch('/appointments/:id', authenticate, updateAppointmentStatus);

// --- Admin Analytics ---
router.get('/admin/analytics', authenticate, authorizeAdmin, getDashboardAnalytics);

// --- Doctors ---
router.get('/doctors', getDoctors);
router.post('/doctors', authenticate, authorizeAdmin, createDoctor);
router.delete('/doctors/:id', authenticate, authorizeAdmin, deleteDoctor);

// --- Services ---
router.get('/services', getServices);
router.post('/services', authenticate, authorizeAdmin, createService);
router.delete('/services/:id', authenticate, authorizeAdmin, deleteService);

// --- Blogs ---
router.get('/blogs', getBlogs);
router.get('/blogs/:slug', getBlogBySlug);
router.post('/blogs', authenticate, authorizeAdmin, createBlog);
router.delete('/blogs/:id', authenticate, authorizeAdmin, deleteBlog);

// --- Testimonials ---
router.get('/testimonials', getTestimonials);
router.get('/admin/testimonials', authenticate, authorizeAdmin, getAllTestimonialsAdmin);
router.post('/testimonials', createTestimonial);
router.patch('/testimonials/:id/approve', authenticate, authorizeAdmin, approveTestimonial);
router.delete('/testimonials/:id', authenticate, authorizeAdmin, deleteTestimonial);

// --- Smile Gallery ---
router.get('/gallery', getGalleryItems);
router.post('/gallery', authenticate, authorizeAdmin, createGalleryItem);
router.delete('/gallery/:id', authenticate, authorizeAdmin, deleteGalleryItem);

// --- Contact Messages ---
router.post('/contact', validate(contactSchema), submitContactMessage);
router.get('/contact', authenticate, authorizeAdmin, getContactMessages);
router.patch('/contact/:id', authenticate, authorizeAdmin, updateContactStatus);

// --- AI Diagnostic Checker ---
router.post('/ai/check-symptoms', validate(symptomSchema), analyzeSymptoms);

export default router;
