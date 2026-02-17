import Message from '../models/Message.js';
import User from '../models/User.js';
import mongoose from 'mongoose';

// Send a new message
export const sendMessage = async (req, res) => {
    try {
        const { senderId, receiverId, text } = req.body;

        // Validate required fields
        if (!senderId || !receiverId || !text) {
            return res.status(400).json({
                error: 'senderId, receiverId, and text are required'
            });
        }

        // Validate text is not empty
        if (text.trim().length === 0) {
            return res.status(400).json({
                error: 'Message text cannot be empty'
            });
        }

        // Validate ObjectIds
        if (!mongoose.Types.ObjectId.isValid(senderId) ||
            !mongoose.Types.ObjectId.isValid(receiverId)) {
            return res.status(400).json({
                error: 'Invalid user ID format'
            });
        }

        // Check if sender exists
        const sender = await User.findById(senderId);
        if (!sender) {
            return res.status(404).json({
                error: 'Sender not found'
            });
        }

        // Check if receiver exists
        const receiver = await User.findById(receiverId);
        if (!receiver) {
            return res.status(404).json({
                error: 'Receiver not found'
            });
        }

        // Create and save message
        const message = new Message({
            senderId,
            receiverId,
            text: text.trim()
        });

        await message.save();

        res.status(201).json({
            _id: message._id,
            senderId: message.senderId,
            receiverId: message.receiverId,
            text: message.text,
            createdAt: message.createdAt
        });

    } catch (error) {
        console.error('Send message error:', error);
        res.status(500).json({
            error: 'Server error sending message'
        });
    }
};

// Get conversation between two users
export const getConversation = async (req, res) => {
    try {
        const { user1, user2 } = req.params;

        // Validate ObjectIds
        if (!mongoose.Types.ObjectId.isValid(user1) ||
            !mongoose.Types.ObjectId.isValid(user2)) {
            return res.status(400).json({
                error: 'Invalid user ID format'
            });
        }

        // Fetch all messages between the two users
        const messages = await Message.find({
            $or: [
                { senderId: user1, receiverId: user2 },
                { senderId: user2, receiverId: user1 }
            ]
        })
            .sort({ createdAt: 1 }) // Ascending order (oldest first)
            .select('_id senderId receiverId text createdAt');

        res.status(200).json(messages);

    } catch (error) {
        console.error('Get conversation error:', error);
        res.status(500).json({
            error: 'Server error fetching conversation'
        });
    }
};
// Mark messages as read
export const markAsRead = async (req, res) => {
    try {
        const { senderId, receiverId } = req.body;

        if (!senderId || !receiverId) {
            return res.status(400).json({
                error: 'senderId and receiverId are required'
            });
        }

        // Mark all messages from the sender to the receiver as read
        const result = await Message.updateMany(
            { senderId: senderId, receiverId: receiverId, isRead: false },
            { $set: { isRead: true } }
        );

        res.status(200).json({
            message: 'Messages marked as read',
            count: result.modifiedCount
        });

    } catch (error) {
        console.error('Mark as read error:', error);
        res.status(500).json({
            error: 'Server error marking messages as read'
        });
    }
};

// Clear conversation between two users
export const clearChat = async (req, res) => {
    try {
        const { user1, user2 } = req.params;

        if (!mongoose.Types.ObjectId.isValid(user1) || !mongoose.Types.ObjectId.isValid(user2)) {
            return res.status(400).json({
                error: 'Invalid user ID format'
            });
        }

        // Delete all messages between the two users
        await Message.deleteMany({
            $or: [
                { senderId: user1, receiverId: user2 },
                { senderId: user2, receiverId: user1 }
            ]
        });

        res.status(200).json({
            message: 'Conversation cleared successfully'
        });

    } catch (error) {
        console.error('Clear chat error:', error);
        res.status(500).json({
            error: 'Server error clearing conversation'
        });
    }
};

// Delete ALL messages from the database
export const deleteAllMessages = async (req, res) => {
    try {
        const result = await Message.deleteMany({});

        res.status(200).json({
            message: 'All messages deleted successfully',
            count: result.deletedCount
        });

    } catch (error) {
        console.error('Delete all messages error:', error);
        res.status(500).json({
            error: 'Server error deleting all messages'
        });
    }
};
