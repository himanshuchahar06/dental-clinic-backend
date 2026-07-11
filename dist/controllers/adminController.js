"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDashboardAnalytics = void 0;
const db_1 = __importDefault(require("../config/db"));
const getDashboardAnalytics = async (req, res) => {
    try {
        const totalAppointments = await db_1.default.appointment.count();
        const pendingAppointments = await db_1.default.appointment.count({ where: { status: 'PENDING' } });
        const confirmedAppointments = await db_1.default.appointment.count({ where: { status: 'CONFIRMED' } });
        const completedAppointments = await db_1.default.appointment.count({ where: { status: 'COMPLETED' } });
        const totalPatients = await db_1.default.patient.count();
        const totalDoctors = await db_1.default.doctor.count();
        // Sum paid appointment service values
        const paidAppointments = await db_1.default.appointment.findMany({
            where: { paymentStatus: 'PAID' },
            include: { service: { select: { price: true } } },
        });
        const totalRevenue = paidAppointments.reduce((sum, appt) => sum + appt.service.price, 0);
        // Fetch monthly breakdowns (mocked grouping or simple query)
        const recentAppointments = await db_1.default.appointment.findMany({
            take: 5,
            orderBy: { createdAt: 'desc' },
            include: {
                patient: { select: { name: true, email: true } },
                doctor: { select: { name: true, specialization: true } },
                service: { select: { name: true, price: true } },
            },
        });
        const recentMessages = await db_1.default.contactMessage.findMany({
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
    }
    catch (error) {
        res.status(500).json({ message: 'Failed to retrieve dashboard analytics', error: error.message });
    }
};
exports.getDashboardAnalytics = getDashboardAnalytics;
