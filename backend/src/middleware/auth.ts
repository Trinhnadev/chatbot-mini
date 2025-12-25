import { Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { AuthRequest, UserPayload } from '../types';

export function authenticateToken(req: AuthRequest, res: Response, next: NextFunction): void {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
        res.status(401).json({ error: 'Access token required' });
        return;
    }

    try {
        const payload = jwt.verify(token, env.JWT_SECRET) as UserPayload;
        req.userId = payload.userId;
        next();
    } catch (error) {
        res.status(403).json({ error: 'Invalid or expired token' });
    }
}

export function generateToken(userId: string, email: string): string {
    return jwt.sign(
        { userId, email } as UserPayload,
        env.JWT_SECRET,
        { expiresIn: '7d' }
    );
}
