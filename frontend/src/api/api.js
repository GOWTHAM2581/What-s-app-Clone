import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const api = axios.create({
    baseURL: `${API_URL}/api`,
    headers: {
        'Content-Type': 'application/json',
    },
});

// User APIs
export const loginUser = async (username) => {
    const response = await api.post('/users/login', { username });
    return response.data;
};

export const getAllUsers = async (currentUserId) => {
    const response = await api.get('/users', {
        params: { currentUserId }
    });
    return response.data;
};

// Message APIs
export const sendMessage = async (senderId, receiverId, text) => {
    const response = await api.post('/messages', {
        senderId,
        receiverId,
        text,
    });
    return response.data;
};

export const getConversation = async (user1, user2) => {
    const response = await api.get(`/messages/${user1}/${user2}`);
    return response.data;
};

export const markAsRead = async (senderId, receiverId) => {
    const response = await api.put('/messages/read', { senderId, receiverId });
    return response.data;
};

export const clearConversation = async (user1, user2) => {
    const response = await api.delete(`/messages/${user1}/${user2}`);
    return response.data;
};

export const deleteAllMessages = async () => {
    const response = await api.delete('/messages/all');
    return response.data;
};

export default api;
