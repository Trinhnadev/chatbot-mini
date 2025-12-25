import { Message } from '../models/Message';
import { env } from '../config/env';
import { logger } from '../utils/logger';
import axios from 'axios';

const SYSTEM_PROMPT = "You are a helpful and concise AI assistant.";
const CONTEXT_MESSAGE_LIMIT = 20;
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

export async function getGeminiResponse(conversationId: string): Promise<string> {
    try {
        // Fetch recent messages for context
        const messages = await Message.find({ conversationId })
            .sort({ createdAt: -1 })
            .limit(CONTEXT_MESSAGE_LIMIT)
            .lean();

        logger.debug(`Calling Gemini with ${messages.length} messages`);

        // Build conversation context as a single prompt
        let prompt = SYSTEM_PROMPT + '\n\n';

        // Add conversation history
        for (const msg of messages.reverse()) {
            const role = msg.role === 'assistant' ? 'Assistant' : 'User';
            prompt += `${role}: ${msg.content}\n`;
        }

        prompt += '\nAssistant:';

        // Call Gemini API directly using REST
        const response = await axios.post(
            `${GEMINI_API_URL}?key=${env.GEMINI_API_KEY}`,
            {
                contents: [{
                    parts: [{
                        text: prompt
                    }]
                }]
            },
            {
                headers: {
                    'Content-Type': 'application/json',
                }
            }
        );

        const aiResponse = response.data?.candidates?.[0]?.content?.parts?.[0]?.text;

        if (!aiResponse) {
            throw new Error('No response from Gemini');
        }

        logger.debug('Gemini response received successfully');
        return aiResponse;
    } catch (error) {
        logger.error('Gemini API error:', error);
        if (error instanceof Error) {
            logger.error('Error message:', error.message);
        }
        if (axios.isAxiosError(error)) {
            logger.error('Response data:', error.response?.data);
            logger.error('Response status:', error.response?.status);
        }
        throw error;
    }
}
