"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateAppointmentStatus = exports.getAppointments = exports.createAppointment = void 0;
const db_1 = __importDefault(require("../config/db"));
const createAppointment = async (req, res) => {
    try {
        const { doctorId, serviceId, dateTime, notes } = req.body;
        const patientId = req.user?.id;
        if (!patientId) {
            res.status(401).json({ message: 'User not authenticated' });
            return;
        }
        const apptTime = new Date(dateTime);
        if (apptTime.getTime() < Date.now()) {
            res.status(400).json({ message: 'Appointment date must be in the future' });
            return;
        }
        // Fetch Doctor and Service to check duration
        const doctor = await db_1.default.doctor.findUnique({ where: { id: doctorId } });
        if (!doctor) {
            res.status(404).json({ message: 'Doctor not found' });
            return;
        }
        const service = await db_1.default.service.findUnique({ where: { id: serviceId } });
        if (!service) {
            res.status(404).json({ message: 'Service not found' });
            return;
        }
        // Check doctor availability slot in availability schedule JSON
        // e.g. availability JSON: {"Monday": ["09:00", "10:00", ...]}
        const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const appointmentDay = days[apptTime.getUTCDay()];
        const appointmentHour = apptTime.getUTCHours().toString().padStart(2, '0') + ':' + apptTime.getUTCMinutes().toString().padStart(2, '0');
        const docAvailability = doctor.availability;
        const daySlots = docAvailability[appointmentDay] || [];
        // We can verify if the time matches one of the general slots or just ensure doctor works on that day
        if (daySlots.length > 0) {
            // If slots are explicitly listed, check if the chosen hour starts in working range
            const hasSlot = daySlots.some(slot => {
                const [slotHour, slotMin] = slot.split(':').map(Number);
                const [appHour, appMin] = [apptTime.getHours(), apptTime.getMinutes()];
                return slotHour === appHour && Math.abs(slotMin - appMin) < 15;
            });
            if (!hasSlot) {
                // Fallback: simple check if within working hours if not exact matching
                const appHour = apptTime.getHours();
                if (appHour < 9 || appHour >= 18) {
                    res.status(400).json({ message: `Doctor is only available between 09:00 and 18:00 on ${appointmentDay}` });
                    return;
                }
            }
        }
        // Check overlaps: check if doctor has any appointment within the service duration window
        const durationMin = service.duration;
        const startRange = new Date(apptTime.getTime() - (durationMin - 1) * 60 * 1000);
        const endRange = new Date(apptTime.getTime() + (durationMin - 1) * 60 * 1000);
        const overlapping = await db_1.default.appointment.findFirst({
            where: {
                doctorId,
                status: { in: ['PENDING', 'CONFIRMED'] },
                dateTime: {
                    gte: startRange,
                    lte: endRange,
                },
            },
        });
        if (overlapping) {
            res.status(400).json({ message: 'Doctor is already booked for this time window. Please pick a different slot.' });
            return;
        }
        const appointment = await db_1.default.appointment.create({
            data: {
                patientId,
                doctorId,
                serviceId,
                dateTime: apptTime,
                notes,
                status: 'PENDING',
                paymentStatus: 'UNPAID',
            },
            include: {
                doctor: { select: { name: true, specialization: true } },
                service: { select: { name: true, price: true } },
            },
        });
        res.status(201).json({
            message: 'Appointment request submitted successfully. Awaiting doctor confirmation.',
            appointment,
        });
    }
    catch (error) {
        res.status(500).json({ message: 'Failed to schedule appointment', error: error.message });
    }
};
exports.createAppointment = createAppointment;
const getAppointments = async (req, res) => {
    try {
        if (!req.user) {
            res.status(401).json({ message: 'Not authenticated' });
            return;
        }
        const { id, role } = req.user;
        let appointments;
        if (role === 'ADMIN') {
            appointments = await db_1.default.appointment.findMany({
                include: {
                    patient: { select: { name: true, email: true, phone: true } },
                    doctor: { select: { name: true, specialization: true } },
                    service: { select: { name: true, price: true, duration: true } },
                },
                orderBy: { dateTime: 'asc' },
            });
        }
        else {
            appointments = await db_1.default.appointment.findMany({
                where: { patientId: id },
                include: {
                    doctor: { select: { name: true, specialization: true, image: true } },
                    service: { select: { name: true, price: true, duration: true } },
                },
                orderBy: { dateTime: 'desc' },
            });
        }
        res.status(200).json({ appointments });
    }
    catch (error) {
        res.status(500).json({ message: 'Failed to retrieve appointments', error: error.message });
    }
};
exports.getAppointments = getAppointments;
const updateAppointmentStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, paymentStatus, paymentId } = req.body;
        const existing = await db_1.default.appointment.findUnique({ where: { id } });
        if (!existing) {
            res.status(404).json({ message: 'Appointment not found' });
            return;
        }
        // Security: Only Admins can change status to CONFIRMED/COMPLETED. Patients can only cancel their own.
        if (req.user?.role !== 'ADMIN' && status && status !== 'CANCELLED') {
            res.status(403).json({ message: 'Forbidden. Only administrators can confirm or complete appointments.' });
            return;
        }
        if (req.user?.role === 'PATIENT' && existing.patientId !== req.user.id) {
            res.status(403).json({ message: 'Forbidden. You can only cancel your own appointments.' });
            return;
        }
        const updated = await db_1.default.appointment.update({
            where: { id },
            data: {
                ...(status && { status }),
                ...(paymentStatus && { paymentStatus }),
                ...(paymentId && { paymentId }),
            },
            include: {
                doctor: { select: { name: true } },
                service: { select: { name: true } },
                patient: { select: { name: true, email: true, phone: true } },
            },
        });
        res.status(200).json({
            message: `Appointment updated successfully to ${status || updated.status}`,
            appointment: updated,
        });
    }
    catch (error) {
        res.status(500).json({ message: 'Failed to update appointment', error: error.message });
    }
};
exports.updateAppointmentStatus = updateAppointmentStatus;
