"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const validate_1 = require("../middleware/validate");
const authController_1 = require("../controllers/authController");
const appointmentController_1 = require("../controllers/appointmentController");
const adminController_1 = require("../controllers/adminController");
const doctorController_1 = require("../controllers/doctorController");
const serviceController_1 = require("../controllers/serviceController");
const blogController_1 = require("../controllers/blogController");
const contentController_1 = require("../controllers/contentController");
const validationSchemas_1 = require("../middleware/validationSchemas");
const router = (0, express_1.Router)();
// --- Authentication ---
router.post('/auth/register', (0, validate_1.validate)(validationSchemas_1.registerSchema), authController_1.registerPatient);
router.post('/auth/login', (0, validate_1.validate)(validationSchemas_1.loginSchema), authController_1.loginPatient);
router.post('/auth/admin/login', (0, validate_1.validate)(validationSchemas_1.loginSchema), authController_1.loginAdmin);
router.get('/auth/profile', auth_1.authenticate, authController_1.getProfile);
// --- Appointments ---
router.post('/appointments', auth_1.authenticate, (0, validate_1.validate)(validationSchemas_1.appointmentSchema), appointmentController_1.createAppointment);
router.get('/appointments', auth_1.authenticate, appointmentController_1.getAppointments);
router.patch('/appointments/:id', auth_1.authenticate, appointmentController_1.updateAppointmentStatus);
// --- Admin Analytics ---
router.get('/admin/analytics', auth_1.authenticate, auth_1.authorizeAdmin, adminController_1.getDashboardAnalytics);
// --- Doctors ---
router.get('/doctors', doctorController_1.getDoctors);
router.post('/doctors', auth_1.authenticate, auth_1.authorizeAdmin, doctorController_1.createDoctor);
router.delete('/doctors/:id', auth_1.authenticate, auth_1.authorizeAdmin, doctorController_1.deleteDoctor);
// --- Services ---
router.get('/services', serviceController_1.getServices);
router.post('/services', auth_1.authenticate, auth_1.authorizeAdmin, serviceController_1.createService);
router.delete('/services/:id', auth_1.authenticate, auth_1.authorizeAdmin, serviceController_1.deleteService);
// --- Blogs ---
router.get('/blogs', blogController_1.getBlogs);
router.get('/blogs/:slug', blogController_1.getBlogBySlug);
router.post('/blogs', auth_1.authenticate, auth_1.authorizeAdmin, blogController_1.createBlog);
router.delete('/blogs/:id', auth_1.authenticate, auth_1.authorizeAdmin, blogController_1.deleteBlog);
// --- Testimonials ---
router.get('/testimonials', contentController_1.getTestimonials);
router.get('/admin/testimonials', auth_1.authenticate, auth_1.authorizeAdmin, contentController_1.getAllTestimonialsAdmin);
router.post('/testimonials', contentController_1.createTestimonial);
router.patch('/testimonials/:id/approve', auth_1.authenticate, auth_1.authorizeAdmin, contentController_1.approveTestimonial);
router.delete('/testimonials/:id', auth_1.authenticate, auth_1.authorizeAdmin, contentController_1.deleteTestimonial);
// --- Smile Gallery ---
router.get('/gallery', contentController_1.getGalleryItems);
router.post('/gallery', auth_1.authenticate, auth_1.authorizeAdmin, contentController_1.createGalleryItem);
router.delete('/gallery/:id', auth_1.authenticate, auth_1.authorizeAdmin, contentController_1.deleteGalleryItem);
// --- Contact Messages ---
router.post('/contact', (0, validate_1.validate)(validationSchemas_1.contactSchema), contentController_1.submitContactMessage);
router.get('/contact', auth_1.authenticate, auth_1.authorizeAdmin, contentController_1.getContactMessages);
router.patch('/contact/:id', auth_1.authenticate, auth_1.authorizeAdmin, contentController_1.updateContactStatus);
// --- AI Diagnostic Checker ---
router.post('/ai/check-symptoms', (0, validate_1.validate)(validationSchemas_1.symptomSchema), contentController_1.analyzeSymptoms);
exports.default = router;
