import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    FlatList,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    Alert,
    ActivityIndicator,
    Text,
} from 'react-native';
import { RouteProp } from '@react-navigation/native';
import { Message } from '../types';
import * as api from '../services/api';
import { cacheMessages, getCachedMessages } from '../services/storage';
import { onNewMessage, offNewMessage } from '../services/socket';
import { MessageBubble } from '../components/MessageBubble';
import { MessageComposer } from '../components/MessageComposer';
import { useAuth } from '../context/AuthContext';

type ChatScreenProps = {
    route: RouteProp<{ params: { conversationId: string } }, 'params'>;
};

export function ChatScreen({ route }: ChatScreenProps) {
    const { conversationId } = route.params;
    const { user } = useAuth();
    const [messages, setMessages] = useState<Message[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSending, setIsSending] = useState(false);
    const flatListRef = useRef<FlatList>(null);

    useEffect(() => {
        loadMessages();

        // Listen for new messages via Socket.IO
        const handleNewMessage = (message: Message) => {
            if (message.conversationId === conversationId) {
                setMessages((prev) => {
                    // Avoid duplicates
                    if (prev.some((m) => m.id === message.id)) {
                        return prev;
                    }
                    return [...prev, message];
                });
                scrollToBottom();
            }
        };

        onNewMessage(handleNewMessage);

        return () => {
            offNewMessage(handleNewMessage);
        };
    }, [conversationId]);

    async function loadMessages() {
        try {
            // Load from cache first
            const cached = await getCachedMessages(conversationId);
            if (cached.length > 0) {
                setMessages(cached);
            }

            // Fetch fresh data
            const response = await api.getMessages(conversationId);
            setMessages(response.messages);
            await cacheMessages(conversationId, response.messages);
            scrollToBottom();
        } catch (error: any) {
            console.error('Failed to load messages:', error);
            Alert.alert('Error', 'Failed to load messages');
        } finally {
            setIsLoading(false);
        }
    }

    async function handleSendMessage(content: string) {
        setIsSending(true);
        try {
            // Optimistically add user message to UI
            const tempUserMessage: Message = {
                id: `temp-${Date.now()}`,
                conversationId,
                userId: user?.id || '',
                role: 'user',
                content,
                createdAt: new Date().toISOString(),
            };
            setMessages((prev) => [...prev, tempUserMessage]);
            scrollToBottom();

            // Send to backend
            const response = await api.sendMessage(conversationId, content);

            // Replace temp message with real messages from server
            setMessages((prev) => {
                const filtered = prev.filter((m) => m.id !== tempUserMessage.id);
                return [...filtered, response.userMessage, response.assistantMessage];
            });

            await cacheMessages(conversationId, messages);
            scrollToBottom();
        } catch (error: any) {
            Alert.alert('Error', error.message || 'Failed to send message');
            // Remove temp message on error
            setMessages((prev) => prev.filter((m) => !m.id.startsWith('temp-')));
        } finally {
            setIsSending(false);
        }
    }

    function scrollToBottom() {
        setTimeout(() => {
            if (messages.length > 0) {
                flatListRef.current?.scrollToEnd({ animated: true });
            }
        }, 150);
    }

    if (isLoading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#007AFF" />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <KeyboardAvoidingView
                style={styles.keyboardView}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
            >
                <View style={styles.chatContainer}>
                    <FlatList
                        ref={flatListRef}
                        style={{ flex: 1 }}
                        data={messages}
                        keyExtractor={(item) => item.id}
                        renderItem={({ item }) => (
                            <MessageBubble message={item} isUser={item.role === 'user'} />
                        )}
                        ListEmptyComponent={
                            <View style={styles.emptyContainer}>
                                <Text style={styles.emptyText}>No messages yet</Text>
                                <Text style={styles.emptySubtext}>Start the conversation!</Text>
                            </View>
                        }
                        contentContainerStyle={messages.length === 0 ? styles.emptyList : styles.contentContainer}
                        showsVerticalScrollIndicator={true}
                        onContentSizeChange={scrollToBottom}
                    />
                </View>

                {isSending && (
                    <View style={styles.sendingIndicator}>
                        <ActivityIndicator size="small" color="#007AFF" />
                        <Text style={styles.sendingText}>AI is thinking...</Text>
                    </View>
                )}

                <MessageComposer onSend={handleSendMessage} disabled={isSending} />
            </KeyboardAvoidingView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        height: '100%',
    },
    keyboardView: {
        flex: 1,
        height: '100%',
    },
    chatContainer: {
        flex: 1,
        overflow: 'hidden',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyList: {
        flex: 1,
    },
    contentContainer: {
        paddingBottom: 8,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyText: {
        fontSize: 18,
        color: '#666666',
        marginBottom: 8,
    },
    emptySubtext: {
        fontSize: 14,
        color: '#999999',
    },
    sendingIndicator: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 8,
        backgroundColor: '#F5F5F5',
    },
    sendingText: {
        marginLeft: 8,
        fontSize: 14,
        color: '#666666',
    },
});
