import { Response, NextFunction } from 'express';
import { Conversation } from '../models/Conversation';
import { Message } from '../models/Message';
import { AppError } from '../middleware/errorHandler';
import { AuthRequest } from '../types';

export async function createConversation(
    req: AuthRequest,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const { title } = req.body;

        const conversation = await Conversation.create({
            userId: req.userId,
            title: title || 'New Conversation',
        });

        res.status(201).json({
            conversation: {
                id: conversation._id,
                userId: conversation.userId,
                title: conversation.title,
                createdAt: conversation.createdAt,
                updatedAt: conversation.updatedAt,
            },
        });
    } catch (error) {
        next(error);
    }
}

export async function getConversations(
    req: AuthRequest,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const conversations = await Conversation.find({ userId: req.userId })
            .sort({ updatedAt: -1 })
            .lean();

        res.json({
            conversations: conversations.map(conv => ({
                id: conv._id,
                userId: conv.userId,
                title: conv.title,
                createdAt: conv.createdAt,
                updatedAt: conv.updatedAt,
            })),
        });
    } catch (error) {
        next(error);
    }
}

export async function getMessages(
    req: AuthRequest,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const { id: conversationId } = req.params;
        const limit = parseInt(req.query.limit as string) || 50;
        const before = req.query.before ? new Date(req.query.before as string) : new Date();

        // Verify conversation ownership
        const conversation = await Conversation.findOne({
            _id: conversationId,
            userId: req.userId,
        });

        if (!conversation) {
            throw new AppError(404, 'Conversation not found');
        }

        // Get messages with pagination
        const messages = await Message.find({
            conversationId,
            createdAt: { $lt: before },
        })
            .sort({ createdAt: -1 })
            .limit(limit)
            .lean();

        res.json({
            messages: messages.reverse().map(msg => ({
                id: msg._id,
                conversationId: msg.conversationId,
                userId: msg.userId,
                role: msg.role,
                content: msg.content,
                createdAt: msg.createdAt,
            })),
            hasMore: messages.length === limit,
        });
    } catch (error) {
        next(error);
    }
}

export async function updateConversation(
    req: AuthRequest,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const { id: conversationId } = req.params;
        const { title } = req.body;

        // Verify conversation ownership
        const conversation = await Conversation.findOne({
            _id: conversationId,
            userId: req.userId,
        });

        if (!conversation) {
            throw new AppError(404, 'Conversation not found');
        }

        // Update conversation
        conversation.title = title;
        await conversation.save();

        res.json({
            conversation: {
                id: conversation._id,
                userId: conversation.userId,
                title: conversation.title,
                createdAt: conversation.createdAt,
                updatedAt: conversation.updatedAt,
            },
        });
    } catch (error) {
        next(error);
    }
}

export async function deleteConversation(
    req: AuthRequest,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const { id: conversationId } = req.params;

        // Verify conversation ownership
        const conversation = await Conversation.findOne({
            _id: conversationId,
            userId: req.userId,
        });

        if (!conversation) {
            throw new AppError(404, 'Conversation not found');
        }

        // Delete all messages in the conversation
        await Message.deleteMany({ conversationId });

        // Delete the conversation
        await Conversation.deleteOne({ _id: conversationId });

        res.status(204).send();
    } catch (error) {
        next(error);
    }
}
