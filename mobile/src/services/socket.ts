import { io, Socket } from 'socket.io-client';
import { API_URL } from '../constants/config';
import { getToken } from './storage';
import { Message } from '../types';

let socket: Socket | null = null;

export async function connectSocket(): Promise<Socket> {
    if (socket?.connected) {
        return socket;
    }

    const token = await getToken();
    if (!token) {
        throw new Error('No authentication token found');
    }

    socket = io(API_URL, {
        auth: { token },
        autoConnect: true,
    });

    socket.on('connect', () => {
        console.log('Socket connected:', socket?.id);
    });

    socket.on('disconnect', () => {
        console.log('Socket disconnected');
    });

    socket.on('connect_error', (error) => {
        console.error('Socket connection error:', error.message);
    });

    return socket;
}

export function disconnectSocket(): void {
    if (socket) {
        socket.disconnect();
        socket = null;
    }
}

export function getSocket(): Socket | null {
    return socket;
}

export function onNewMessage(callback: (message: Message) => void): void {
    socket?.on('message:new', callback);
}

export function offNewMessage(callback?: (message: Message) => void): void {
    if (callback) {
        socket?.off('message:new', callback);
    } else {
        socket?.off('message:new');
    }
}

export function joinConversation(conversationId: string): void {
    socket?.emit('join:conversation', conversationId);
}

export function leaveConversation(conversationId: string): void {
    socket?.emit('leave:conversation', conversationId);
}
