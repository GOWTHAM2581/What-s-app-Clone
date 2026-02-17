export const initializeSocket = (io) => {
    // Store connected users: { userId: socketId }
    const connectedUsers = new Map();

    io.on('connection', (socket) => {
        console.log('New socket connection:', socket.id);

        // User joins with their userId
        socket.on('join', (userId) => {
            if (!userId) {
                console.log('Join attempted without userId');
                return;
            }

            // Join a room with the userId
            socket.join(userId);
            connectedUsers.set(userId, socket.id);

            console.log(`User ${userId} joined with socket ${socket.id}`);
            console.log('Connected users:', Array.from(connectedUsers.keys()));

            // Broadcast to everyone that a user is online/joined
            io.emit('userJoined', userId);
        });

        // Handle new message
        socket.on('sendMessage', (message) => {
            const { senderId, receiverId, text, _id, createdAt } = message;

            if (!senderId || !receiverId || !text) {
                console.log('Invalid message data received');
                return;
            }

            console.log(`Message from ${senderId} to ${receiverId}: ${text}`);

            // Emit to receiver's room
            io.to(receiverId).emit('newMessage', {
                _id,
                senderId,
                receiverId,
                text,
                createdAt
            });

            // Also emit to sender's room for UI consistency
            io.to(senderId).emit('newMessage', {
                _id,
                senderId,
                receiverId,
                text,
                createdAt
            });
        });

        // Handle mark as read
        socket.on('markRead', ({ senderId, receiverId }) => {
            console.log(`User ${receiverId} marked messages from ${senderId} as read`);
            // Notify the sender that their messages to this receiver were read
            io.to(senderId).emit('messagesRead', { readerId: receiverId });
        });

        // Handle disconnect
        socket.on('disconnect', () => {
            // Find and remove disconnected user
            for (const [userId, socketId] of connectedUsers.entries()) {
                if (socketId === socket.id) {
                    connectedUsers.delete(userId);
                    console.log(`User ${userId} disconnected`);
                    break;
                }
            }
            console.log('Socket disconnected:', socket.id);
            console.log('Connected users:', Array.from(connectedUsers.keys()));
        });
    });
};
