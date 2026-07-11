import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../config/db';
import { AuthenticatedRequest } from '../middleware/auth';

const JWT_SECRET = process.env.JWT_SECRET || 'ultra_secure_premium_dental_clinic_secret_2026_token_encryption_key';
// Typecast to avoid MS sign options mismatch
const JWT_EXPIRES_IN = (process.env.JWT_EXPIRES_IN || '7d') as any;

export const registerPatient = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, password, phone } = req.body;

    const existingPatient = await prisma.patient.findUnique({ where: { email } });
    if (existingPatient) {
      res.status(400).json({ message: 'Patient with this email already exists' });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const patient = await prisma.patient.create({
      data: {
        name,
        email,
        passwordHash,
        phone,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        createdAt: true,
      },
    });

    const token = jwt.sign({ id: patient.id, email: patient.email, role: 'PATIENT' }, JWT_SECRET, {
      expiresIn: JWT_EXPIRES_IN,
    });

    res.status(201).json({
      message: 'Registration successful',
      token,
      user: { ...patient, role: 'PATIENT' },
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to register patient', error: (error as Error).message });
  }
};

export const loginPatient = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    const patient = await prisma.patient.findUnique({ where: { email } });
    if (!patient) {
      res.status(401).json({ message: 'Invalid email or password' });
      return;
    }

    const isValid = await bcrypt.compare(password, patient.passwordHash);
    if (!isValid) {
      res.status(401).json({ message: 'Invalid email or password' });
      return;
    }

    const token = jwt.sign({ id: patient.id, email: patient.email, role: 'PATIENT' }, JWT_SECRET, {
      expiresIn: JWT_EXPIRES_IN,
    });

    res.status(200).json({
      message: 'Login successful',
      token,
      user: {
        id: patient.id,
        name: patient.name,
        email: patient.email,
        phone: patient.phone,
        role: 'PATIENT',
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to log in', error: (error as Error).message });
  }
};

export const loginAdmin = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    const admin = await prisma.admin.findUnique({ where: { email } });
    if (!admin) {
      res.status(401).json({ message: 'Invalid email or password' });
      return;
    }

    const isValid = await bcrypt.compare(password, admin.passwordHash);
    if (!isValid) {
      res.status(401).json({ message: 'Invalid email or password' });
      return;
    }

    const token = jwt.sign({ id: admin.id, email: admin.email, role: 'ADMIN' }, JWT_SECRET, {
      expiresIn: JWT_EXPIRES_IN,
    });

    res.status(200).json({
      message: 'Admin login successful',
      token,
      user: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: 'ADMIN',
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to log in admin', error: (error as Error).message });
  }
};

export const getProfile = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Not authenticated' });
      return;
    }

    const { id, role } = req.user;

    if (role === 'ADMIN') {
      const admin = await prisma.admin.findUnique({
        where: { id },
        select: { id: true, name: true, email: true, role: true },
      });
      if (!admin) {
        res.status(404).json({ message: 'Admin not found' });
        return;
      }
      res.status(200).json({ user: { ...admin, role: 'ADMIN' } });
    } else {
      const patient = await prisma.patient.findUnique({
        where: { id },
        select: { id: true, name: true, email: true, phone: true },
      });
      if (!patient) {
        res.status(404).json({ message: 'Patient not found' });
        return;
      }
      res.status(200).json({ user: { ...patient, role: 'PATIENT' } });
    }
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch user profile', error: (error as Error).message });
  }
};
