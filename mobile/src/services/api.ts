import axios from 'axios';
import { API_URL } from '../constants/config';
import { getToken } from './storage';
import {
    AuthResponse,
    ConversationsResponse,
    MessagesResponse,
    SendMessageResponse,
    Conversation,
} from '../types';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor to add auth token
api.interceptors.request.use(
    async (config) => {
        const token = await getToken();
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor for error handling
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response) {
            // Server responded with error
            const message = error.response.data?.error || 'An error occurred';
            throw new Error(message);
        } else if (error.request) {
            // Request made but no response
            throw new Error('Network error. Please check your connection.');
        } else {
            throw new Error('An unexpected error occurred');
        }
    }
);

// Auth endpoints
export async function register(email: string, password: string): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/auth/register', { email, password });
    return response.data;
}

export async function login(email: string, password: string): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/auth/login', { email, password });
    return response.data;
}

export async function getMe(): Promise<{ user: any }> {
    const response = await api.get('/auth/me');
    return response.data;
}

// Conversation endpoints
export async function getConversations(): Promise<ConversationsResponse> {
    const response = await api.get<ConversationsResponse>('/conversations');
    return response.data;
}

export async function createConversation(title?: string): Promise<{ conversation: Conversation }> {
    const response = await api.post('/conversations', { title });
    return response.data;
}

export async function getMessages(
    conversationId: string,
    limit = 50,
    before?: string
): Promise<MessagesResponse> {
    const params: any = { limit };
    if (before) params.before = before;
    const response = await api.get<MessagesResponse>(`/conversations/${conversationId}/messages`, {
        params,
    });
    return response.data;
}

export async function sendMessage(
    conversationId: string,
    content: string
): Promise<SendMessageResponse> {
    const response = await api.post<SendMessageResponse>(
        `/conversations/${conversationId}/messages`,
        { content }
    );
    return response.data;
}

export async function renameConversation(
    conversationId: string,
    title: string
): Promise<{ conversation: Conversation }> {
    const response = await api.patch(`/conversations/${conversationId}`, { title });
    return response.data;
}

export async function deleteConversation(conversationId: string): Promise<void> {
    await api.delete(`/conversations/${conversationId}`);
}

export default api;
