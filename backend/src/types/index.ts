import { Request } from 'express';

export interface AuthRequest extends Request {
    userId?: string;
}

export interface UserPayload {
    userId: string;
    email: string;
}

export interface RegisterDto {
    email: string;
    password: string;
}

export interface LoginDto {
    email: string;
    password: string;
}

export interface CreateConversationDto {
    title?: string;
}

export interface SendMessageDto {
    content: string;
}

export interface MessageRole {
    USER: 'user';
    ASSISTANT: 'assistant';
    SYSTEM: 'system';
}

export const MESSAGE_ROLES: MessageRole = {
    USER: 'user',
    ASSISTANT: 'assistant',
    SYSTEM: 'system',
};
