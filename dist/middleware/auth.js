"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authorizeAdmin = exports.authenticate = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const db_1 = __importDefault(require("../config/db"));
const JWT_SECRET = process.env.JWT_SECRET || 'ultra_secure_premium_dental_clinic_secret_2026_token_encryption_key';
const authenticate = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            res.status(401).json({ message: 'Authorization token required' });
            return;
        }
        const token = authHeader.split(' ')[1];
        const decoded = jsonwebtoken_1.default.verify(token, JWT_SECRET);
        // Verify token actor still exists in database
        if (decoded.role === 'ADMIN') {
            const admin = await db_1.default.admin.findUnique({ where: { id: decoded.id } });
            if (!admin) {
                res.status(401).json({ message: 'Admin account not found or deactivated' });
                return;
            }
        }
        else {
            const patient = await db_1.default.patient.findUnique({ where: { id: decoded.id } });
            if (!patient) {
                res.status(401).json({ message: 'Patient account not found or deactivated' });
                return;
            }
        }
        req.user = decoded;
        next();
    }
    catch (error) {
        res.status(401).json({ message: 'Invalid or expired authorization token' });
    }
};
exports.authenticate = authenticate;
const authorizeAdmin = (req, res, next) => {
    if (!req.user || req.user.role !== 'ADMIN') {
        res.status(403).json({ message: 'Access forbidden. Administrator credentials required.' });
        return;
    }
    next();
};
exports.authorizeAdmin = authorizeAdmin;
