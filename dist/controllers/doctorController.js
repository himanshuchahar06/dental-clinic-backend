"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteDoctor = exports.createDoctor = exports.getDoctors = void 0;
const db_1 = __importDefault(require("../config/db"));
const getDoctors = async (req, res) => {
    try {
        const doctors = await db_1.default.doctor.findMany({
            orderBy: { name: 'asc' },
        });
        res.status(200).json({ doctors });
    }
    catch (error) {
        res.status(500).json({ message: 'Failed to retrieve doctors', error: error.message });
    }
};
exports.getDoctors = getDoctors;
const createDoctor = async (req, res) => {
    try {
        const { name, email, specialization, image, bio, experience, availability } = req.body;
        const existing = await db_1.default.doctor.findUnique({ where: { email } });
        if (existing) {
            res.status(400).json({ message: 'Doctor with this email already exists' });
            return;
        }
        const doctor = await db_1.default.doctor.create({
            data: {
                name,
                email,
                specialization,
                image,
                bio,
                experience: Number(experience),
                availability: availability || {
                    "Monday": ["09:00", "10:00", "11:00", "14:00", "15:00", "16:00"],
                    "Tuesday": ["09:00", "10:00", "11:00", "14:00", "15:00", "16:00"],
                    "Wednesday": ["09:00", "10:00", "11:00", "14:00", "15:00", "16:00"],
                    "Thursday": ["09:00", "10:00", "11:00", "14:00", "15:00", "16:00"],
                    "Friday": ["09:00", "10:00", "11:00", "14:00", "15:00", "16:00"]
                },
            },
        });
        res.status(201).json({ message: 'Doctor profile created successfully', doctor });
    }
    catch (error) {
        res.status(500).json({ message: 'Failed to create doctor profile', error: error.message });
    }
};
exports.createDoctor = createDoctor;
const deleteDoctor = async (req, res) => {
    try {
        const { id } = req.params;
        await db_1.default.doctor.delete({ where: { id } });
        res.status(200).json({ message: 'Doctor profile deleted successfully' });
    }
    catch (error) {
        res.status(500).json({ message: 'Failed to delete doctor profile', error: error.message });
    }
};
exports.deleteDoctor = deleteDoctor;
