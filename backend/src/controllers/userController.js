import User from '../models/User.js';
import Message from '../models/Message.js';

// Login or create user
export const loginUser = async (req, res) => {
    // ... (logic remains same, just ensuring imports are at top)
    try {
        const { username } = req.body;

        if (!username || username.trim().length === 0) {
            return res.status(400).json({
                error: 'Username is required'
            });
        }

        let user = await User.findOne({ username: username.trim() });

        if (!user) {
            user = new User({ username: username.trim() });
            await user.save();
        }

        res.status(200).json({
            _id: user._id,
            username: user.username,
            createdAt: user.createdAt
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            error: 'Server error during login'
        });
    }
};

// Get all users with their last message and unread counts
export const getAllUsers = async (req, res) => {
    try {
        const { currentUserId } = req.query;

        const users = await User.find({})
            .select('_id username createdAt');

        // Fetch last message and unread count for each user
        const usersWithStats = await Promise.all(users.map(async (user) => {
            const userObj = user.toObject();

            if (currentUserId && currentUserId !== user._id.toString()) {
                // Get last message
                const lastMessage = await Message.findOne({
                    $or: [
                        { senderId: currentUserId, receiverId: user._id },
                        { senderId: user._id, receiverId: currentUserId }
                    ]
                })
                    .sort({ createdAt: -1 })
                    .select('text createdAt senderId isRead');

                // Get unread count (messages sent BY this user TO me that are !isRead)
                const unreadCount = await Message.countDocuments({
                    senderId: user._id,
                    receiverId: currentUserId,
                    isRead: false
                });

                userObj.lastMessage = lastMessage;
                userObj.unreadCount = unreadCount;
                userObj.lastActive = lastMessage ? lastMessage.createdAt : user.createdAt;
            } else {
                userObj.lastActive = user.createdAt;
                userObj.unreadCount = 0;
            }

            return userObj;
        }));

        // Sort by last active time (most recent first)
        usersWithStats.sort((a, b) => new Date(b.lastActive) - new Date(a.lastActive));

        res.status(200).json(usersWithStats);

    } catch (error) {
        console.error('Get users error:', error);
        res.status(500).json({
            error: 'Server error fetching users'
        });
    }
};
