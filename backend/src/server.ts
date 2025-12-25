import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { env } from './config/env';
import { connectDatabase } from './config/database';
import { initializeSocket } from './services/socket.service';
import { errorHandler } from './middleware/errorHandler';
import { generalLimiter } from './middleware/rateLimiter';
import { logger } from './utils/logger';

// Routes
import authRoutes from './routes/auth.routes';
import conversationRoutes from './routes/conversation.routes';
import healthRoutes from './routes/health.routes';

async function startServer() {
    // Create Express app
    const app = express();
    const httpServer = createServer(app);

    // Middleware
    app.use(cors({
        origin: env.CORS_ORIGIN,
        credentials: true,
    }));
    app.use(express.json());
    app.use(generalLimiter);

    // Routes
    app.use('/health', healthRoutes);
    app.use('/auth', authRoutes);
    app.use('/conversations', conversationRoutes);

    // Error handler (must be last)
    app.use(errorHandler);

    // Initialize Socket.IO
    initializeSocket(httpServer);

    // Connect to database
    await connectDatabase();

    // Start server
    const PORT = parseInt(env.PORT);
    httpServer.listen(PORT, () => {
        logger.info(`🚀 Server running on port ${PORT}`);
        logger.info(`📝 Environment: ${env.NODE_ENV}`);
        logger.info(`🔗 Health check: http://localhost:${PORT}/health`);
    });

    // Graceful shutdown
    process.on('SIGTERM', () => {
        logger.info('SIGTERM received, shutting down gracefully');
        httpServer.close(() => {
            logger.info('Server closed');
            process.exit(0);
        });
    });
}

startServer().catch((error) => {
    logger.error('Failed to start server:', error);
    process.exit(1);
});
