import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Clipboard, Alert } from 'react-native';
import Markdown from 'react-native-markdown-display';
import { Message } from '../types';

interface MessageBubbleProps {
    message: Message;
    isUser: boolean;
}

export function MessageBubble({ message, isUser }: MessageBubbleProps) {
    const [liked, setLiked] = useState<boolean | null>(null);

    const handleCopy = () => {
        Clipboard.setString(message.content);
        Alert.alert('Copied', 'Message copied to clipboard');
    };

    const handleLike = () => {
        setLiked(liked === true ? null : true);
    };

    const handleDislike = () => {
        setLiked(liked === false ? null : false);
    };

    return (
        <View style={[styles.container, isUser ? styles.userContainer : styles.assistantContainer]}>
            <View style={[styles.bubble, isUser ? styles.userBubble : styles.assistantBubble]}>
                <Markdown
                    style={{
                        body: {
                            color: isUser ? '#FFFFFF' : '#000000',
                            fontSize: 16,
                            lineHeight: 22,
                        },
                        paragraph: {
                            marginTop: 0,
                            marginBottom: 8,
                        },
                        strong: {
                            fontWeight: 'bold',
                        },
                        em: {
                            fontStyle: 'italic',
                        },
                        code_inline: {
                            backgroundColor: isUser ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.1)',
                            paddingHorizontal: 4,
                            paddingVertical: 2,
                            borderRadius: 4,
                            fontFamily: 'monospace',
                        },
                        code_block: {
                            backgroundColor: isUser ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.1)',
                            padding: 8,
                            borderRadius: 8,
                            fontFamily: 'monospace',
                        },
                        fence: {
                            backgroundColor: isUser ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.1)',
                            padding: 8,
                            borderRadius: 8,
                            fontFamily: 'monospace',
                        },
                        bullet_list: {
                            marginBottom: 8,
                        },
                        ordered_list: {
                            marginBottom: 8,
                        },
                        list_item: {
                            marginBottom: 4,
                        },
                    }}
                >
                    {message.content}
                </Markdown>
                <Text style={styles.timestamp}>
                    {new Date(message.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                    })}
                </Text>
            </View>

            {!isUser && (
                <View style={styles.actionButtons}>
                    <TouchableOpacity style={styles.actionButton} onPress={handleCopy}>
                        <Text style={styles.actionIcon}>⧉</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={styles.actionButton}
                        onPress={handleLike}
                    >
                        <Text style={[
                            styles.actionIcon,
                            liked === true && styles.actionIconLiked
                        ]}>
                            {liked === true ? '▲' : '△'}
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={styles.actionButton}
                        onPress={handleDislike}
                    >
                        <Text style={[
                            styles.actionIcon,
                            liked === false && styles.actionIconDisliked
                        ]}>
                            {liked === false ? '▼' : '▽'}
                        </Text>
                    </TouchableOpacity>
                </View>
            )}
        </View>
    );
}



const styles = StyleSheet.create({
    container: {
        marginVertical: 4,
        marginHorizontal: 12,
    },
    userContainer: {
        alignItems: 'flex-end',
    },
    assistantContainer: {
        alignItems: 'flex-start',
    },
    bubble: {
        maxWidth: '75%',
        padding: 12,
        borderRadius: 16,
    },
    userBubble: {
        backgroundColor: '#007AFF',
        borderBottomRightRadius: 4,
    },
    assistantBubble: {
        backgroundColor: '#E9ECEF',
        borderBottomLeftRadius: 4,
    },
    text: {
        fontSize: 16,
        lineHeight: 22,
    },
    userText: {
        color: '#FFFFFF',
    },
    assistantText: {
        color: '#000000',
    },
    timestamp: {
        fontSize: 11,
        marginTop: 4,
        opacity: 0.6,
    },
    actionButtons: {
        flexDirection: 'row',
        marginTop: 4,
        marginLeft: 12,
        gap: 8,
    },
    actionButton: {
        padding: 6,
        borderRadius: 8,
        backgroundColor: 'transparent',
    },
    actionIcon: {
        fontSize: 16,
        opacity: 0.6,
    },
    actionIconLiked: {
        opacity: 1,
    },
    actionIconDisliked: {
        opacity: 1,
    },
});
