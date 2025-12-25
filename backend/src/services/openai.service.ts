import OpenAI from 'openai';
import { Message } from '../models/Message';
import { env } from '../config/env';
import { logger } from '../utils/logger';

const openai = new OpenAI({
    apiKey: env.OPENAI_API_KEY,
});

const SYSTEM_PROMPT = "You are a helpful and concise AI assistant.";
const CONTEXT_MESSAGE_LIMIT = 20;

export async function getOpenAIResponse(conversationId: string): Promise<string> {
    try {
        // Fetch recent messages for context
        const messages = await Message.find({ conversationId })
            .sort({ createdAt: -1 })
            .limit(CONTEXT_MESSAGE_LIMIT)
            .lean();

        // Format messages for OpenAI (reverse to chronological order)
        const formattedMessages: OpenAI.Chat.ChatCompletionMessageParam[] = [
            { role: 'system', content: SYSTEM_PROMPT },
            ...messages.reverse().map(msg => ({
                role: msg.role as 'user' | 'assistant' | 'system',
                content: msg.content,
            })),
        ];

        logger.debug(`Calling OpenAI with ${formattedMessages.length} messages`);

        // Call OpenAI API
        const completion = await openai.chat.completions.create({
            model: 'gpt-3.5-turbo',
            messages: formattedMessages,
            temperature: 0.7,
            max_tokens: 500,
        });

        const response = completion.choices[0]?.message?.content;

        if (!response) {
            throw new Error('No response from OpenAI');
        }

        return response;
    } catch (error) {
        logger.error('OpenAI API error:', error);
        if (error instanceof Error) {
            logger.error('Error message:', error.message);
            logger.error('Error stack:', error.stack);
        }
        if (typeof error === 'object' && error !== null) {
            logger.error('Error details:', JSON.stringify(error, null, 2));
        }
        throw error;
    }
}
