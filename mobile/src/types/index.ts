export interface User {
    id: string;
    email: string;
    createdAt: string;
}

export interface Conversation {
    id: string;
    userId: string;
    title: string;
    createdAt: string;
    updatedAt: string;
}

export interface Message {
    id: string;
    conversationId: string;
    userId: string;
    role: 'user' | 'assistant' | 'system';
    content: string;
    createdAt: string;
}

export interface AuthResponse {
    message: string;
    token: string;
    user: User;
}

export interface ConversationsResponse {
    conversations: Conversation[];
}

export interface MessagesResponse {
    messages: Message[];
    hasMore: boolean;
}

export interface SendMessageResponse {
    userMessage: Message;
    assistantMessage: Message;
}
