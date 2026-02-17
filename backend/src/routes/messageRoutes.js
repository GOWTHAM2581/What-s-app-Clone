import express from 'express';
import { sendMessage, getConversation, markAsRead, clearChat, deleteAllMessages } from '../controllers/messageController.js';

const router = express.Router();

// POST /api/messages - Send a new message
router.post('/', sendMessage);

// GET /api/messages/:user1/:user2 - Get conversation between two users
router.get('/:user1/:user2', getConversation);

// PUT /api/messages/read - Mark messages as read
router.put('/read', markAsRead);

// DELETE /api/messages/all - Delete all messages (Global)
router.delete('/all', deleteAllMessages);

// DELETE /api/messages/:user1/:user2 - Clear conversation
router.delete('/:user1/:user2', clearChat);

export default router;
