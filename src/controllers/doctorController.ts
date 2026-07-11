import { Request, Response } from 'express';
import prisma from '../config/db';

export const getDoctors = async (req: Request, res: Response): Promise<void> => {
  try {
    const doctors = await prisma.doctor.findMany({
      orderBy: { name: 'asc' },
    });
    const parsedDoctors = doctors.map(doc => ({
      ...doc,
      availability: typeof doc.availability === 'string' ? JSON.parse(doc.availability) : doc.availability
    }));
    res.status(200).json({ doctors: parsedDoctors });
  } catch (error) {
    res.status(500).json({ message: 'Failed to retrieve doctors', error: (error as Error).message });
  }
};

export const createDoctor = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, specialization, image, bio, experience, availability } = req.body;

    const existing = await prisma.doctor.findUnique({ where: { email } });
    if (existing) {
      res.status(400).json({ message: 'Doctor with this email already exists' });
      return;
    }

    const defaultAvailability = {
      "Monday": ["09:00", "10:00", "11:00", "14:00", "15:00", "16:00"],
      "Tuesday": ["09:00", "10:00", "11:00", "14:00", "15:00", "16:00"],
      "Wednesday": ["09:00", "10:00", "11:00", "14:00", "15:00", "16:00"],
      "Thursday": ["09:00", "10:00", "11:00", "14:00", "15:00", "16:00"],
      "Friday": ["09:00", "10:00", "11:00", "14:00", "15:00", "16:00"]
    };

    const doctor = await prisma.doctor.create({
      data: {
        name,
        email,
        specialization,
        image,
        bio,
        experience: Number(experience),
        availability: JSON.stringify(availability || defaultAvailability),
      },
    });

    res.status(201).json({ message: 'Doctor profile created successfully', doctor });
  } catch (error) {
    res.status(500).json({ message: 'Failed to create doctor profile', error: (error as Error).message });
  }
};

export const deleteDoctor = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    await prisma.doctor.delete({ where: { id } });
    res.status(200).json({ message: 'Doctor profile deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete doctor profile', error: (error as Error).message });
  }
};
