import { Request, Response } from 'express';
import prisma from '../config/db';

export const getServices = async (req: Request, res: Response): Promise<void> => {
  try {
    const services = await prisma.service.findMany({
      orderBy: { name: 'asc' },
    });
    res.status(200).json({ services });
  } catch (error) {
    res.status(500).json({ message: 'Failed to retrieve services', error: (error as Error).message });
  }
};

export const createService = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, description, price, duration, category, image } = req.body;

    const existing = await prisma.service.findUnique({ where: { name } });
    if (existing) {
      res.status(400).json({ message: 'Service with this name already exists' });
      return;
    }

    const service = await prisma.service.create({
      data: {
        name,
        description,
        price: Number(price),
        duration: Number(duration),
        category,
        image,
      },
    });

    res.status(201).json({ message: 'Service created successfully', service });
  } catch (error) {
    res.status(500).json({ message: 'Failed to create service', error: (error as Error).message });
  }
};

export const deleteService = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    await prisma.service.delete({ where: { id } });
    res.status(200).json({ message: 'Service deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete service', error: (error as Error).message });
  }
};
