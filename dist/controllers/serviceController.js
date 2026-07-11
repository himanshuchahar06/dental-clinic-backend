"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteService = exports.createService = exports.getServices = void 0;
const db_1 = __importDefault(require("../config/db"));
const getServices = async (req, res) => {
    try {
        const services = await db_1.default.service.findMany({
            orderBy: { name: 'asc' },
        });
        res.status(200).json({ services });
    }
    catch (error) {
        res.status(500).json({ message: 'Failed to retrieve services', error: error.message });
    }
};
exports.getServices = getServices;
const createService = async (req, res) => {
    try {
        const { name, description, price, duration, category, image } = req.body;
        const existing = await db_1.default.service.findUnique({ where: { name } });
        if (existing) {
            res.status(400).json({ message: 'Service with this name already exists' });
            return;
        }
        const service = await db_1.default.service.create({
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
    }
    catch (error) {
        res.status(500).json({ message: 'Failed to create service', error: error.message });
    }
};
exports.createService = createService;
const deleteService = async (req, res) => {
    try {
        const { id } = req.params;
        await db_1.default.service.delete({ where: { id } });
        res.status(200).json({ message: 'Service deleted successfully' });
    }
    catch (error) {
        res.status(500).json({ message: 'Failed to delete service', error: error.message });
    }
};
exports.deleteService = deleteService;
