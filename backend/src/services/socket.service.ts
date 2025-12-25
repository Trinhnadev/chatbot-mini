import { Server as HTTPServer } from 'http';
import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { UserPayload } from '../types';
import { logger } from '../utils/logger';

let io: Server;

export function initializeSocket(httpServer: HTTPServer): Server {
    io = new Server(httpServer, {
        cors: {
            origin: env.CORS_ORIGIN,
            credentials: true,
        },
    });

    // Socket.IO authentication middleware
    io.use((socket: Socket, next) => {
        const token = socket.handshake.auth.token;

        if (!token) {
            return next(new Error('Authentication token required'));
        }

        try {
            const payload = jwt.verify(token, env.JWT_SECRET) as UserPayload;
            (socket as any).userId = payload.userId;
            next();
        } catch (error) {
            next(new Error('Invalid token'));
        }
    });

    io.on('connection', (socket: Socket) => {
        const userId = (socket as any).userId;
        logger.info(`Socket connected: ${socket.id}, User: ${userId}`);

        // Join user-specific room
        socket.join(`user:${userId}`);

        socket.on('disconnect', () => {
            logger.info(`Socket disconnected: ${socket.id}`);
        });

        socket.on('error', (error) => {
            logger.error('Socket error:', error);
        });
    });

    logger.info('✅ Socket.IO initialized');
    return io;
}

export function getIO(): Server {
    if (!io) {
        throw new Error('Socket.IO not initialized');
    }
    return io;
}

export function emitMessageEvent(conversationId: string, message: any): void {
    if (io) {
        // Emit to all clients in the conversation room
        io.to(`conversation:${conversationId}`).emit('message:new', message);
    }
}

export function joinConversationRoom(socket: Socket, conversationId: string): void {
    socket.join(`conversation:${conversationId}`);
    logger.debug(`Socket ${socket.id} joined conversation:${conversationId}`);
}

export function leaveConversationRoom(socket: Socket, conversationId: string): void {
    socket.leave(`conversation:${conversationId}`);
    logger.debug(`Socket ${socket.id} left conversation:${conversationId}`);
}
