import { Request, Response } from 'express';
import prisma from '../config/db';

// --- Testimonials ---
export const getTestimonials = async (req: Request, res: Response): Promise<void> => {
  try {
    const testimonials = await prisma.testimonial.findMany({
      where: { approved: true },
      orderBy: { createdAt: 'desc' },
    });
    res.status(200).json({ testimonials });
  } catch (error) {
    res.status(500).json({ message: 'Failed to retrieve testimonials', error: (error as Error).message });
  }
};

export const getAllTestimonialsAdmin = async (req: Request, res: Response): Promise<void> => {
  try {
    const testimonials = await prisma.testimonial.findMany({
      orderBy: { createdAt: 'desc' },
    });
    res.status(200).json({ testimonials });
  } catch (error) {
    res.status(500).json({ message: 'Failed to retrieve testimonials', error: (error as Error).message });
  }
};

export const createTestimonial = async (req: Request, res: Response): Promise<void> => {
  try {
    const { patientName, patientImage, rating, comment } = req.body;
    const testimonial = await prisma.testimonial.create({
      data: {
        patientName,
        patientImage: patientImage || null,
        rating: Number(rating),
        comment,
        approved: false, // requires admin approval
      },
    });
    res.status(201).json({ message: 'Testimonial submitted, awaiting admin approval', testimonial });
  } catch (error) {
    res.status(500).json({ message: 'Failed to submit testimonial', error: (error as Error).message });
  }
};

export const approveTestimonial = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const testimonial = await prisma.testimonial.update({
      where: { id },
      data: { approved: true },
    });
    res.status(200).json({ message: 'Testimonial approved', testimonial });
  } catch (error) {
    res.status(500).json({ message: 'Failed to approve testimonial', error: (error as Error).message });
  }
};

export const deleteTestimonial = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    await prisma.testimonial.delete({ where: { id } });
    res.status(200).json({ message: 'Testimonial deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete testimonial', error: (error as Error).message });
  }
};


// --- Smile Gallery ---
export const getGalleryItems = async (req: Request, res: Response): Promise<void> => {
  try {
    const items = await prisma.galleryItem.findMany({
      orderBy: { createdAt: 'desc' },
    });
    res.status(200).json({ items });
  } catch (error) {
    res.status(500).json({ message: 'Failed to retrieve gallery items', error: (error as Error).message });
  }
};

export const createGalleryItem = async (req: Request, res: Response): Promise<void> => {
  try {
    const { beforeImage, afterImage, description, category } = req.body;
    const item = await prisma.galleryItem.create({
      data: { beforeImage, afterImage, description, category },
    });
    res.status(201).json({ message: 'Gallery item added', item });
  } catch (error) {
    res.status(500).json({ message: 'Failed to add gallery item', error: (error as Error).message });
  }
};

export const deleteGalleryItem = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    await prisma.galleryItem.delete({ where: { id } });
    res.status(200).json({ message: 'Gallery item deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete gallery item', error: (error as Error).message });
  }
};


// --- Contact Messages ---
export const submitContactMessage = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, phone, message } = req.body;
    const contact = await prisma.contactMessage.create({
      data: { name, email, phone, message },
    });
    res.status(201).json({ message: 'Message sent successfully. We will contact you soon.', contact });
  } catch (error) {
    res.status(500).json({ message: 'Failed to submit contact message', error: (error as Error).message });
  }
};

export const getContactMessages = async (req: Request, res: Response): Promise<void> => {
  try {
    const messages = await prisma.contactMessage.findMany({
      orderBy: { createdAt: 'desc' },
    });
    res.status(200).json({ messages });
  } catch (error) {
    res.status(500).json({ message: 'Failed to retrieve contact messages', error: (error as Error).message });
  }
};

export const updateContactStatus = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { status } = req.body; // READ, REPLIED
    const contact = await prisma.contactMessage.update({
      where: { id },
      data: { status },
    });
    res.status(200).json({ message: `Message marked as ${status}`, contact });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update message status', error: (error as Error).message });
  }
};


// --- AI Symptom Checker / Assistant ---
export const analyzeSymptoms = async (req: Request, res: Response): Promise<void> => {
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
      } else {
        condition = 'Dental Caries (Cavity) or Impacted Tooth';
        severity = 'MEDIUM';
        serviceSearch = 'Wisdom Tooth';
        advice = 'Avoid chewing on the affected side. An X-Ray is recommended to determine cavity depth.';
      }
    } else if (text.includes('bleed') || text.includes('gum') || text.includes('red') || text.includes('swollen')) {
      condition = 'Gingivitis or Periodontal Disease';
      severity = 'MEDIUM';
      serviceSearch = 'Teeth Cleaning';
      advice = 'Brush gently with a soft bristle brush, floss daily, and schedule a professional cleaning and scaling session.';
    } else if (text.includes('crooked') || text.includes('crowd') || text.includes('gap') || text.includes('bite') || text.includes('straight')) {
      condition = 'Dental Malocclusion';
      severity = 'LOW';
      serviceSearch = 'Invisalign';
      advice = 'Ideal for orthodontic correction. An intraoral 3D scan will map your customized correction path.';
    } else if (text.includes('yellow') || text.includes('stain') || text.includes('dark') || text.includes('whiten')) {
      condition = 'Enamel Discoloration';
      severity = 'LOW';
      serviceSearch = 'Teeth Whitening';
      advice = 'Cosmetic concern. Professional whitening or porcelain veneers will quickly restore bright shading.';
    } else if (text.includes('miss') || text.includes('lost') || text.includes('gap') || text.includes('broke')) {
      condition = 'Tooth Loss / Fractured Tooth';
      severity = 'MEDIUM';
      serviceSearch = 'Dental Implant';
      advice = 'Replacing the tooth root preserves jawbone structure. Implants offer a natural-looking solution.';
    } else if (text.includes('sensitive') || text.includes('cold') || text.includes('hot')) {
      condition = 'Dentinal Hypersensitivity';
      severity = 'LOW';
      serviceSearch = 'Smile Design';
      advice = 'Use desensitizing toothpaste. Avoid highly acidic foods that wear down protective enamel.';
    }

    // Query matched services and doctors in database to make recommendation dynamic
    const matchedService = await prisma.service.findFirst({
      where: { name: { contains: serviceSearch, mode: 'insensitive' } }
    });

    const doctors = await prisma.doctor.findMany({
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
  } catch (error) {
    res.status(500).json({ message: 'AI diagnostics failed', error: (error as Error).message });
  }
};
