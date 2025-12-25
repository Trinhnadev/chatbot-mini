import { Router } from 'express';
import {
    createConversation,
    getConversations,
    getMessages,
    updateConversation,
    deleteConversation,
} from '../controllers/conversation.controller';
import { sendMessage } from '../controllers/message.controller';
import { validate, createConversationSchema, sendMessageSchema } from '../middleware/validation';
import { authenticateToken } from '../middleware/auth';
import { messageLimiter } from '../middleware/rateLimiter';

const router = Router();

// All routes require authentication
router.use(authenticateToken);

router.get('/', getConversations);
router.post('/', validate(createConversationSchema), createConversation);
router.patch('/:id', updateConversation);
router.delete('/:id', deleteConversation);
router.get('/:id/messages', getMessages);
router.post('/:id/messages', messageLimiter, validate(sendMessageSchema), sendMessage);

export default router;
