import { Response } from 'express';
import prisma from '../config/db';
import { AuthenticatedRequest } from '../middleware/auth';

export const getDashboardAnalytics = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const totalAppointments = await prisma.appointment.count();
    const pendingAppointments = await prisma.appointment.count({ where: { status: 'PENDING' } });
    const confirmedAppointments = await prisma.appointment.count({ where: { status: 'CONFIRMED' } });
    const completedAppointments = await prisma.appointment.count({ where: { status: 'COMPLETED' } });
    
    const totalPatients = await prisma.patient.count();
    const totalDoctors = await prisma.doctor.count();

    // Sum paid appointment service values
    const paidAppointments = await prisma.appointment.findMany({
      where: { paymentStatus: 'PAID' },
      include: { service: { select: { price: true } } },
    });
    
    const totalRevenue = paidAppointments.reduce((sum, appt) => sum + appt.service.price, 0);

    // Fetch monthly breakdowns (mocked grouping or simple query)
    const recentAppointments = await prisma.appointment.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        patient: { select: { name: true, email: true } },
        doctor: { select: { name: true, specialization: true } },
        service: { select: { name: true, price: true } },
      },
    });

    const recentMessages = await prisma.contactMessage.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
    });

    res.status(200).json({
      analytics: {
        totalAppointments,
        pendingAppointments,
        confirmedAppointments,
        completedAppointments,
        totalPatients,
        totalDoctors,
        totalRevenue,
      },
      recentAppointments,
      recentMessages,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to retrieve dashboard analytics', error: (error as Error).message });
  }
};
