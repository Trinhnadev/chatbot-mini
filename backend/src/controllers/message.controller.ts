import { Response, NextFunction } from 'express';
import { Conversation } from '../models/Conversation';
import { Message } from '../models/Message';
import { AppError } from '../middleware/errorHandler';
import { AuthRequest } from '../types';
import { getGeminiResponse } from '../services/gemini.service';
import { emitMessageEvent } from '../services/socket.service';
import { logger } from '../utils/logger';

export async function sendMessage(
    req: AuthRequest,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const { id: conversationId } = req.params;
        const { content } = req.body;

        // Verify conversation ownership
        const conversation = await Conversation.findOne({
            _id: conversationId,
            userId: req.userId,
        });

        if (!conversation) {
            throw new AppError(404, 'Conversation not found');
        }

        // Save user message
        const userMessage = await Message.create({
            conversationId,
            userId: req.userId,
            role: 'user',
            content,
        });

        // Emit user message event
        emitMessageEvent(conversationId, {
            id: userMessage._id.toString(),
            conversationId: userMessage.conversationId.toString(),
            userId: userMessage.userId.toString(),
            role: userMessage.role,
            content: userMessage.content,
            createdAt: userMessage.createdAt,
        });

        // Update conversation timestamp
        conversation.updatedAt = new Date();
        await conversation.save();

        // Get AI response
        let assistantContent: string;
        try {
            assistantContent = await getGeminiResponse(conversationId);
        } catch (error) {
            logger.error('Gemini API error:', error);
            assistantContent = "Sorry, I had trouble responding. Please try again.";
        }

        // Save assistant message
        const assistantMessage = await Message.create({
            conversationId,
            userId: req.userId,
            role: 'assistant',
            content: assistantContent,
        });

        // Emit assistant message event
        emitMessageEvent(conversationId, {
            id: assistantMessage._id.toString(),
            conversationId: assistantMessage.conversationId.toString(),
            userId: assistantMessage.userId.toString(),
            role: assistantMessage.role,
            content: assistantMessage.content,
            createdAt: assistantMessage.createdAt,
        });

        // Update conversation title if it's the first message
        if (conversation.title === 'New Conversation') {
            conversation.title = content.substring(0, 50) + (content.length > 50 ? '...' : '');
            await conversation.save();
        }

        res.status(201).json({
            userMessage: {
                id: userMessage._id,
                conversationId: userMessage.conversationId,
                userId: userMessage.userId,
                role: userMessage.role,
                content: userMessage.content,
                createdAt: userMessage.createdAt,
            },
            assistantMessage: {
                id: assistantMessage._id,
                conversationId: assistantMessage.conversationId,
                userId: assistantMessage.userId,
                role: assistantMessage.role,
                content: assistantMessage.content,
                createdAt: assistantMessage.createdAt,
            },
        });
    } catch (error) {
        next(error);
    }
}
