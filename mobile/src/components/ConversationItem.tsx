import React, { useState } from 'react';
import { TouchableOpacity, Text, StyleSheet, View, Alert, Platform, Modal } from 'react-native';
import { Conversation } from '../types';

interface ConversationItemProps {
    conversation: Conversation;
    onPress: () => void;
    onRename?: (conversationId: string, newTitle: string) => void;
    onDelete?: (conversationId: string) => void;
}

export function ConversationItem({ conversation, onPress, onRename, onDelete }: ConversationItemProps) {
    const [menuVisible, setMenuVisible] = useState(false);

    const handleRename = () => {
        setMenuVisible(false);
        setTimeout(() => {
            if (Platform.OS === 'ios') {
                Alert.prompt(
                    'Rename Conversation',
                    'Enter new name:',
                    [
                        { text: 'Cancel', style: 'cancel' },
                        {
                            text: 'Save',
                            onPress: (newTitle) => {
                                if (newTitle && newTitle.trim() && onRename) {
                                    onRename(conversation.id, newTitle.trim());
                                }
                            },
                        },
                    ],
                    'plain-text',
                    conversation.title
                );
            } else {
                const newTitle = window.prompt('Enter new name:', conversation.title);
                if (newTitle && newTitle.trim() && onRename) {
                    onRename(conversation.id, newTitle.trim());
                }
            }
        }, 100);
    };

    const handleDelete = () => {
        setMenuVisible(false);
        setTimeout(() => {
            const confirmDelete = window.confirm('Delete this conversation?\n\nThis action cannot be undone.');
            if (confirmDelete && onDelete) {
                onDelete(conversation.id);
            }
        }, 100);
    };

    return (
        <TouchableOpacity style={styles.container} onPress={onPress}>
            <View style={styles.content}>
                <Text style={styles.title} numberOfLines={1}>
                    {conversation.title}
                </Text>
                <Text style={styles.timestamp}>
                    {new Date(conversation.updatedAt).toLocaleDateString()} at{' '}
                    {new Date(conversation.updatedAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                    })}
                </Text>
            </View>
            <View>
                <TouchableOpacity
                    style={styles.menuButton}
                    onPress={() => setMenuVisible(!menuVisible)}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                    <Text style={styles.menuIcon}>⋯</Text>
                </TouchableOpacity>

                {menuVisible && (
                    <>
                        <TouchableOpacity
                            style={styles.menuOverlay}
                            onPress={() => setMenuVisible(false)}
                            activeOpacity={1}
                        />
                        <View style={styles.menuDropdown}>
                            <TouchableOpacity
                                style={styles.menuItem}
                                onPress={handleRename}
                            >
                                <Text style={styles.menuItemText}>✏️ Rename</Text>
                            </TouchableOpacity>
                            <View style={styles.menuDivider} />
                            <TouchableOpacity
                                style={styles.menuItem}
                                onPress={handleDelete}
                            >
                                <Text style={[styles.menuItemText, styles.menuItemDanger]}>🗑️ Delete</Text>
                            </TouchableOpacity>
                        </View>
                    </>
                )}
            </View>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        backgroundColor: '#FFFFFF',
        borderBottomWidth: 1,
        borderBottomColor: '#E0E0E0',
    },
    content: {
        flex: 1,
    },
    title: {
        fontSize: 17,
        fontWeight: '600',
        color: '#000000',
        marginBottom: 4,
    },
    timestamp: {
        fontSize: 14,
        color: '#666666',
    },
    menuButton: {
        padding: 8,
        marginLeft: 8,
    },
    menuIcon: {
        fontSize: 24,
        color: '#666666',
        fontWeight: 'bold',
    },
    menuOverlay: {
        position: 'absolute',
        top: 0,
        left: -1000,
        right: -1000,
        bottom: -1000,
        backgroundColor: 'transparent',
        zIndex: 998,
    },
    menuDropdown: {
        position: 'absolute',
        top: 40,
        right: 0,
        backgroundColor: '#FFFFFF',
        borderRadius: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 8,
        elevation: 5,
        minWidth: 150,
        zIndex: 999,
        borderWidth: 1,
        borderColor: '#E0E0E0',
    },
    menuItem: {
        padding: 12,
        paddingHorizontal: 16,
    },
    menuItemText: {
        fontSize: 16,
        color: '#000000',
    },
    menuItemDanger: {
        color: '#FF3B30',
    },
    menuDivider: {
        height: 1,
        backgroundColor: '#E0E0E0',
    },
});
