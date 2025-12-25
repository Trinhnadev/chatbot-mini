import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { Conversation, Message } from '../types';

const TOKEN_KEY = 'auth_token';
const CONVERSATIONS_KEY = 'cached_conversations';
const MESSAGES_PREFIX = 'cached_messages_';

// Platform-specific token storage
// Use AsyncStorage for web (SecureStore is not available on web)
// Use SecureStore for native platforms (more secure)
export async function saveToken(token: string): Promise<void> {
    if (Platform.OS === 'web') {
        await AsyncStorage.setItem(TOKEN_KEY, token);
    } else {
        await SecureStore.setItemAsync(TOKEN_KEY, token);
    }
}

export async function getToken(): Promise<string | null> {
    if (Platform.OS === 'web') {
        return await AsyncStorage.getItem(TOKEN_KEY);
    } else {
        return await SecureStore.getItemAsync(TOKEN_KEY);
    }
}

export async function deleteToken(): Promise<void> {
    if (Platform.OS === 'web') {
        await AsyncStorage.removeItem(TOKEN_KEY);
    } else {
        await SecureStore.deleteItemAsync(TOKEN_KEY);
    }
}

// Conversation caching
export async function cacheConversations(conversations: Conversation[]): Promise<void> {
    await AsyncStorage.setItem(CONVERSATIONS_KEY, JSON.stringify(conversations));
}

export async function getCachedConversations(): Promise<Conversation[]> {
    const cached = await AsyncStorage.getItem(CONVERSATIONS_KEY);
    return cached ? JSON.parse(cached) : [];
}

// Message caching
export async function cacheMessages(conversationId: string, messages: Message[]): Promise<void> {
    await AsyncStorage.setItem(`${MESSAGES_PREFIX}${conversationId}`, JSON.stringify(messages));
}

export async function getCachedMessages(conversationId: string): Promise<Message[]> {
    const cached = await AsyncStorage.getItem(`${MESSAGES_PREFIX}${conversationId}`);
    return cached ? JSON.parse(cached) : [];
}

export async function clearCache(): Promise<void> {
    await AsyncStorage.clear();
}
