import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    FlatList,
    TouchableOpacity,
    StyleSheet,
    RefreshControl,
    Alert,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useFocusEffect } from '@react-navigation/native';
import { Conversation } from '../types';
import * as api from '../services/api';
import { cacheConversations, getCachedConversations } from '../services/storage';
import { ConversationItem } from '../components/ConversationItem';
import { LoadingIndicator } from '../components/LoadingIndicator';

type ConversationListScreenProps = {
    navigation: StackNavigationProp<any>;
};

export function ConversationListScreen({ navigation }: ConversationListScreenProps) {
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);

    useEffect(() => {
        loadConversations();
    }, []);

    useFocusEffect(
        useCallback(() => {
            refreshConversations();
        }, [])
    );

    async function loadConversations() {
        try {
            // Load from cache first
            const cached = await getCachedConversations();
            if (cached.length > 0) {
                setConversations(cached);
            }

            // Then fetch fresh data
            const response = await api.getConversations();
            setConversations(response.conversations);
            await cacheConversations(response.conversations);
        } catch (error: any) {
            console.error('Failed to load conversations:', error);
        } finally {
            setIsLoading(false);
        }
    }

    async function refreshConversations() {
        setIsRefreshing(true);
        try {
            const response = await api.getConversations();
            setConversations(response.conversations);
            await cacheConversations(response.conversations);
        } catch (error: any) {
            console.error('Failed to refresh conversations:', error);
        } finally {
            setIsRefreshing(false);
        }
    }

    async function createNewConversation() {
        try {
            const response = await api.createConversation();
            navigation.navigate('Chat', { conversationId: response.conversation.id });
        } catch (error: any) {
            Alert.alert('Error', 'Failed to create conversation');
        }
    }

    async function handleRename(conversationId: string, newTitle: string) {
        try {
            await api.renameConversation(conversationId, newTitle);
            // Update local state
            setConversations(prev =>
                prev.map(conv =>
                    conv.id === conversationId ? { ...conv, title: newTitle } : conv
                )
            );
            Alert.alert('Success', 'Conversation renamed');
        } catch (error: any) {
            Alert.alert('Error', 'Failed to rename conversation');
        }
    }

    async function handleDelete(conversationId: string) {
        try {
            await api.deleteConversation(conversationId);
            // Update local state
            setConversations(prev => prev.filter(conv => conv.id !== conversationId));
            Alert.alert('Success', 'Conversation deleted');
        } catch (error: any) {
            Alert.alert('Error', 'Failed to delete conversation');
        }
    }

    if (isLoading) {
        return <LoadingIndicator />;
    }

    return (
        <View style={styles.container}>
            <FlatList
                data={conversations}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <ConversationItem
                        conversation={item}
                        onPress={() => navigation.navigate('Chat', { conversationId: item.id })}
                        onRename={handleRename}
                        onDelete={handleDelete}
                    />
                )}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyText}>No conversations yet</Text>
                        <Text style={styles.emptySubtext}>Tap + to start chatting</Text>
                    </View>
                }
                refreshControl={
                    <RefreshControl refreshing={isRefreshing} onRefresh={refreshConversations} />
                }
            />

            <TouchableOpacity style={styles.fab} onPress={createNewConversation}>
                <Text style={styles.fabText}>+</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F5F5F5',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingTop: 100,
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
    fab: {
        position: 'absolute',
        right: 20,
        bottom: 20,
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: '#007AFF',
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
    },
    fabText: {
        fontSize: 32,
        color: '#FFFFFF',
        fontWeight: '300',
    },
});
