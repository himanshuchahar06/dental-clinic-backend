"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.analyzeSymptoms = exports.updateContactStatus = exports.getContactMessages = exports.submitContactMessage = exports.deleteGalleryItem = exports.createGalleryItem = exports.getGalleryItems = exports.deleteTestimonial = exports.approveTestimonial = exports.createTestimonial = exports.getAllTestimonialsAdmin = exports.getTestimonials = void 0;
const db_1 = __importDefault(require("../config/db"));
// --- Testimonials ---
const getTestimonials = async (req, res) => {
    try {
        const testimonials = await db_1.default.testimonial.findMany({
            where: { approved: true },
            orderBy: { createdAt: 'desc' },
        });
        res.status(200).json({ testimonials });
    }
    catch (error) {
        res.status(500).json({ message: 'Failed to retrieve testimonials', error: error.message });
    }
};
exports.getTestimonials = getTestimonials;
const getAllTestimonialsAdmin = async (req, res) => {
    try {
        const testimonials = await db_1.default.testimonial.findMany({
            orderBy: { createdAt: 'desc' },
        });
        res.status(200).json({ testimonials });
    }
    catch (error) {
        res.status(500).json({ message: 'Failed to retrieve testimonials', error: error.message });
    }
};
exports.getAllTestimonialsAdmin = getAllTestimonialsAdmin;
const createTestimonial = async (req, res) => {
    try {
        const { patientName, patientImage, rating, comment } = req.body;
        const testimonial = await db_1.default.testimonial.create({
            data: {
                patientName,
                patientImage: patientImage || null,
                rating: Number(rating),
                comment,
                approved: false, // requires admin approval
            },
        });
        res.status(201).json({ message: 'Testimonial submitted, awaiting admin approval', testimonial });
    }
    catch (error) {
        res.status(500).json({ message: 'Failed to submit testimonial', error: error.message });
    }
};
exports.createTestimonial = createTestimonial;
const approveTestimonial = async (req, res) => {
    try {
        const { id } = req.params;
        const testimonial = await db_1.default.testimonial.update({
            where: { id },
            data: { approved: true },
        });
        res.status(200).json({ message: 'Testimonial approved', testimonial });
    }
    catch (error) {
        res.status(500).json({ message: 'Failed to approve testimonial', error: error.message });
    }
};
exports.approveTestimonial = approveTestimonial;
const deleteTestimonial = async (req, res) => {
    try {
        const { id } = req.params;
        await db_1.default.testimonial.delete({ where: { id } });
        res.status(200).json({ message: 'Testimonial deleted' });
    }
    catch (error) {
        res.status(500).json({ message: 'Failed to delete testimonial', error: error.message });
    }
};
exports.deleteTestimonial = deleteTestimonial;
// --- Smile Gallery ---
const getGalleryItems = async (req, res) => {
    try {
        const items = await db_1.default.galleryItem.findMany({
            orderBy: { createdAt: 'desc' },
        });
        res.status(200).json({ items });
    }
    catch (error) {
        res.status(500).json({ message: 'Failed to retrieve gallery items', error: error.message });
    }
};
exports.getGalleryItems = getGalleryItems;
const createGalleryItem = async (req, res) => {
    try {
        const { beforeImage, afterImage, description, category } = req.body;
        const item = await db_1.default.galleryItem.create({
            data: { beforeImage, afterImage, description, category },
        });
        res.status(201).json({ message: 'Gallery item added', item });
    }
    catch (error) {
        res.status(500).json({ message: 'Failed to add gallery item', error: error.message });
    }
};
exports.createGalleryItem = createGalleryItem;
const deleteGalleryItem = async (req, res) => {
    try {
        const { id } = req.params;
        await db_1.default.galleryItem.delete({ where: { id } });
        res.status(200).json({ message: 'Gallery item deleted' });
    }
    catch (error) {
        res.status(500).json({ message: 'Failed to delete gallery item', error: error.message });
    }
};
exports.deleteGalleryItem = deleteGalleryItem;
// --- Contact Messages ---
const submitContactMessage = async (req, res) => {
    try {
        const { name, email, phone, message } = req.body;
        const contact = await db_1.default.contactMessage.create({
            data: { name, email, phone, message },
        });
        res.status(201).json({ message: 'Message sent successfully. We will contact you soon.', contact });
    }
    catch (error) {
        res.status(500).json({ message: 'Failed to submit contact message', error: error.message });
    }
};
exports.submitContactMessage = submitContactMessage;
const getContactMessages = async (req, res) => {
    try {
        const messages = await db_1.default.contactMessage.findMany({
            orderBy: { createdAt: 'desc' },
        });
        res.status(200).json({ messages });
    }
    catch (error) {
        res.status(500).json({ message: 'Failed to retrieve contact messages', error: error.message });
    }
};
exports.getContactMessages = getContactMessages;
const updateContactStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body; // READ, REPLIED
        const contact = await db_1.default.contactMessage.update({
            where: { id },
            data: { status },
        });
        res.status(200).json({ message: `Message marked as ${status}`, contact });
    }
    catch (error) {
        res.status(500).json({ message: 'Failed to update message status', error: error.message });
    }
};
exports.updateContactStatus = updateContactStatus;
// --- AI Symptom Checker / Assistant ---
const analyzeSymptoms = async (req, res) => {
    try {
        const { symptoms } = req.body; // Expected free text or symptom tags
        if (!symptoms || typeof symptoms !== 'string') {
            res.status(400).json({ message: 'A description of symptoms is required for analysis.' });
            return;
        }
        const text = symptoms.toLowerCase();
        let condition = 'General Dental Consultation Required';
        let severity = 'LOW';
        let serviceSearch = 'Teeth Cleaning';
        let advice = 'We recommend scheduling a routine checkup to analyze your dental health.';
        // Rule-based diagnostic search
        if (text.includes('pain') || text.includes('ache') || text.includes('throbbing') || text.includes('severe')) {
            if (text.includes('hot') || text.includes('cold') || text.includes('deep') || text.includes('nerve')) {
                condition = 'Pulpal Inflammation or Deep Cavity (Possible Nerve Damage)';
                severity = 'HIGH';
                serviceSearch = 'Root Canal';
                advice = 'Please limit hot or cold beverages. Secure an immediate checkup to avoid root damage or abscess formation.';
            }
            else {
                condition = 'Dental Caries (Cavity) or Impacted Tooth';
                severity = 'MEDIUM';
                serviceSearch = 'Wisdom Tooth';
                advice = 'Avoid chewing on the affected side. An X-Ray is recommended to determine cavity depth.';
            }
        }
        else if (text.includes('bleed') || text.includes('gum') || text.includes('red') || text.includes('swollen')) {
            condition = 'Gingivitis or Periodontal Disease';
            severity = 'MEDIUM';
            serviceSearch = 'Teeth Cleaning';
            advice = 'Brush gently with a soft bristle brush, floss daily, and schedule a professional cleaning and scaling session.';
        }
        else if (text.includes('crooked') || text.includes('crowd') || text.includes('gap') || text.includes('bite') || text.includes('straight')) {
            condition = 'Dental Malocclusion';
            severity = 'LOW';
            serviceSearch = 'Invisalign';
            advice = 'Ideal for orthodontic correction. An intraoral 3D scan will map your customized correction path.';
        }
        else if (text.includes('yellow') || text.includes('stain') || text.includes('dark') || text.includes('whiten')) {
            condition = 'Enamel Discoloration';
            severity = 'LOW';
            serviceSearch = 'Teeth Whitening';
            advice = 'Cosmetic concern. Professional whitening or porcelain veneers will quickly restore bright shading.';
        }
        else if (text.includes('miss') || text.includes('lost') || text.includes('gap') || text.includes('broke')) {
            condition = 'Tooth Loss / Fractured Tooth';
            severity = 'MEDIUM';
            serviceSearch = 'Dental Implant';
            advice = 'Replacing the tooth root preserves jawbone structure. Implants offer a natural-looking solution.';
        }
        else if (text.includes('sensitive') || text.includes('cold') || text.includes('hot')) {
            condition = 'Dentinal Hypersensitivity';
            severity = 'LOW';
            serviceSearch = 'Smile Design';
            advice = 'Use desensitizing toothpaste. Avoid highly acidic foods that wear down protective enamel.';
        }
        // Query matched services and doctors in database to make recommendation dynamic
        const matchedService = await db_1.default.service.findFirst({
            where: { name: { contains: serviceSearch, mode: 'insensitive' } }
        });
        const doctors = await db_1.default.doctor.findMany({
            take: 2,
            orderBy: { rating: 'desc' }
        });
        res.status(200).json({
            analysis: {
                condition,
                severity,
                advice,
                recommendedService: matchedService || { name: 'Comprehensive Consultation', price: 99, duration: 30 },
                recommendedDoctors: doctors.map(doc => ({ id: doc.id, name: doc.name, specialization: doc.specialization, image: doc.image }))
            }
        });
    }
    catch (error) {
        res.status(500).json({ message: 'AI diagnostics failed', error: error.message });
    }
};
exports.analyzeSymptoms = analyzeSymptoms;
