import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

let socket = null;

export const initializeSocket = () => {
    if (!socket) {
        socket = io(SOCKET_URL, {
            transports: ['websocket', 'polling'],
            reconnection: true,
            reconnectionDelay: 1000,
            reconnectionAttempts: 5,
        });

        socket.on('connect', () => {
            console.log('✅ Socket connected:', socket.id);
        });

        socket.on('disconnect', () => {
            console.log('❌ Socket disconnected');
        });

        socket.on('connect_error', (error) => {
            console.error('Socket connection error:', error);
        });
    }
    return socket;
};

export const getSocket = () => {
    if (!socket) {
        return initializeSocket();
    }
    return socket;
};

export const joinRoom = (userId) => {
    const currentSocket = getSocket();
    if (currentSocket && userId) {
        currentSocket.emit('join', userId);
        console.log('Joined room:', userId);
    }
};

export const sendSocketMessage = (message) => {
    const currentSocket = getSocket();
    if (currentSocket) {
        currentSocket.emit('sendMessage', message);
    }
};

export const onNewMessage = (callback) => {
    const currentSocket = getSocket();
    if (currentSocket) {
        currentSocket.on('newMessage', callback);
    }
};

export const offNewMessage = () => {
    const currentSocket = getSocket();
    if (currentSocket) {
        currentSocket.off('newMessage');
    }
};

export const onUserJoined = (callback) => {
    const currentSocket = getSocket();
    if (currentSocket) {
        currentSocket.on('userJoined', callback);
    }
};

export const offUserJoined = () => {
    const currentSocket = getSocket();
    if (currentSocket) {
        currentSocket.off('userJoined');
    }
};

export const emitMarkRead = (senderId, receiverId) => {
    const currentSocket = getSocket();
    if (currentSocket) {
        currentSocket.emit('markRead', { senderId, receiverId });
    }
};

export const onMessagesRead = (callback) => {
    const currentSocket = getSocket();
    if (currentSocket) {
        currentSocket.on('messagesRead', callback);
    }
};

export const offMessagesRead = () => {
    const currentSocket = getSocket();
    if (currentSocket) {
        currentSocket.off('messagesRead');
    }
};

export const disconnectSocket = () => {
    if (socket) {
        socket.disconnect();
        socket = null;
    }
};

export default {
    initializeSocket,
    getSocket,
    joinRoom,
    sendSocketMessage,
    onNewMessage,
    offNewMessage,
    onUserJoined,
    offUserJoined,
    emitMarkRead,
    onMessagesRead,
    offMessagesRead,
    disconnectSocket,
};
