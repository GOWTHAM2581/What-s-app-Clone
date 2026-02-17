import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import UserList from '../components/UserList';
import ChatWindow from '../components/ChatWindow';
import { getAllUsers, markAsRead, deleteAllMessages } from '../api/api';
import { initializeSocket, joinRoom, onNewMessage, offNewMessage, onUserJoined, offUserJoined, emitMarkRead, onMessagesRead, offMessagesRead } from '../socket/socket';

const Chat = () => {
    const [currentUser, setCurrentUser] = useState(null);
    const [users, setUsers] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null);
    const [messages, setMessages] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [showSettings, setShowSettings] = useState(false);
    const navigate = useNavigate();
    const settingsRef = useRef(null);

    // Close settings menu when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (settingsRef.current && !settingsRef.current.contains(event.target)) {
                setShowSettings(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Check if user is logged in
    useEffect(() => {
        const storedUser = localStorage.getItem('currentUser');
        if (!storedUser) {
            navigate('/');
            return;
        }

        try {
            const user = JSON.parse(storedUser);
            setCurrentUser(user);
        } catch (error) {
            console.error('Error parsing user data:', error);
            localStorage.removeItem('currentUser');
            navigate('/');
        }
    }, [navigate]);

    // Initialize socket and fetch users
    useEffect(() => {
        if (!currentUser) return;

        // Initialize socket connection
        initializeSocket();

        // Join user's room
        joinRoom(currentUser._id);

        // Fetch all users
        fetchUsers();

        // Listen for new messages
        onNewMessage(handleNewMessage);

        // Listen for new users joining
        onUserJoined(() => fetchUsers());

        // Listen for when MY messages are read by someone else
        onMessagesRead(({ readerId }) => {
            if (selectedUser && selectedUser._id === readerId) {
                setMessages(prev => prev.map(msg =>
                    msg.senderId === currentUser._id ? { ...msg, isRead: true } : msg
                ));
            }
        });

        // Cleanup on unmount
        return () => {
            offNewMessage();
            offUserJoined();
            offMessagesRead();
        };
    }, [currentUser, selectedUser]); // Re-register listener when selectedUser changes

    const fetchUsers = async () => {
        try {
            const allUsers = await getAllUsers(currentUser._id);
            setUsers(allUsers);
        } catch (error) {
            console.error('Error fetching users:', error);
        }
    };

    const markAsSeen = async (senderId) => {
        if (!currentUser || !senderId) return;
        try {
            await markAsRead(senderId, currentUser._id);
            // Notify the sender via socket instantly
            emitMarkRead(senderId, currentUser._id);

            // Update local state IMMEDIATELY to clear badges
            setUsers(prevUsers => prevUsers.map(u =>
                u._id === senderId ? { ...u, unreadCount: 0 } : u
            ));
        } catch (error) {
            console.error('Error marking messages as read:', error);
        }
    };

    const handleNewMessage = (message) => {
        // Refresh user list to update last message preview and counts
        fetchUsers();

        // Only add message if it's part of current conversation
        if (selectedUser) {
            const isRelevant =
                (message.senderId === currentUser._id && message.receiverId === selectedUser._id) ||
                (message.senderId === selectedUser._id && message.receiverId === currentUser._id);

            if (isRelevant) {
                // If it's from the other person to me, mark as seen immediately
                if (message.senderId === selectedUser._id) {
                    markAsSeen(selectedUser._id);
                }

                setMessages((prevMessages) => {
                    // Check if message already exists (avoid duplicates)
                    const exists = prevMessages.some((msg) => msg._id === message._id);
                    if (exists) return prevMessages;

                    return [...prevMessages, message];
                });
            }
        }
    };

    const handleSelectUser = (user) => {
        setSelectedUser(user);
        setMessages([]); // Clear messages when switching users

        // Mark messages as seen when opening the chat
        if (user.unreadCount > 0) {
            markAsSeen(user._id);
        }
    };

    const handleClearAllMessages = async () => {
        if (!window.confirm('WARNING: This will delete ALL messages for EVERYONE in the whole app. This cannot be undone. Proceed?')) {
            setShowSettings(false);
            return;
        }

        try {
            await deleteAllMessages();
            setMessages([]); // Clear current view
            fetchUsers(); // Clear previews in sidebar
            setShowSettings(false);
            alert('All messages have been deleted successfully.');
        } catch (error) {
            console.error('Error deleting all messages:', error);
            alert('Failed to delete all messages.');
        }
    };

    const handleLogout = () => {
        if (window.confirm('Are you sure you want to logout?')) {
            localStorage.removeItem('currentUser');
            navigate('/');
        }
    };

    if (!currentUser) {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="text-gray-500">Loading...</div>
            </div>
        );
    }

    return (
        <div className="h-screen bg-gray-200 md:py-4 flex items-center justify-center font-sans overflow-hidden">
            {/* Desktop Container */}
            <div className="w-full h-full md:max-w-screen-2xl md:h-[95vh] bg-white flex shadow-2xl overflow-hidden relative">

                {/* Left Side: Sidebar */}
                <div className={`w-full md:w-1/3 lg:w-[400px] flex flex-col border-r border-gray-300 ${selectedUser ? 'hidden md:flex' : 'flex'}`}>

                    {/* Sidebar Header */}
                    <div className="bg-[#f0f2f5] px-4 py-3 flex items-center justify-between border-b border-gray-200">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-whatsapp-teal flex items-center justify-center text-white font-bold text-lg">
                                {currentUser.username.charAt(0).toUpperCase()}
                            </div>
                            <span className="font-medium text-gray-700">{currentUser.username}</span>
                        </div>
                        <div className="flex items-center gap-4 text-gray-500">
                            <div className="relative" ref={settingsRef}>
                                <button
                                    onClick={() => setShowSettings(!showSettings)}
                                    className={`hover:text-gray-700 transition-colors p-1 rounded-full ${showSettings ? 'bg-gray-200 text-gray-800' : ''}`}
                                    title="Menu"
                                >
                                    <svg viewBox="0 0 24 24" width="22" height="22" className="fill-current"><path d="M12,7c1.104,0,2-0.896,2-2c0-1.104-0.896-2-2-2S10,3.896,10,5C10,6.104,10.896,7,12,7z M12,10c-1.104,0-2,0.896-2,2 c0,1.104,0.896,2,2,2s2-0.896,2-2C14,10.896,13.104,10,12,10z M12,17c-1.104,0-2,0.896-2,2c0,1.104,0.896,2,2,2s2-0.896,2-2 C14,17.896,13.104,17,12,17z"></path></svg>
                                </button>

                                {showSettings && (
                                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-md shadow-lg py-1 z-50 border border-gray-100 animate-in fade-in zoom-in-95 duration-100 origin-top-right">
                                        <button
                                            onClick={handleClearAllMessages}
                                            className="block w-full text-left px-4 py-3 text-sm text-red-600 hover:bg-[#f5f6f6] transition-colors"
                                        >
                                            Clear all messages (Admin)
                                        </button>
                                        <button
                                            onClick={() => setShowSettings(false)}
                                            className="block w-full text-left px-4 py-3 text-sm text-[#111b21] hover:bg-[#f5f6f6] transition-colors"
                                        >
                                            Settings
                                        </button>
                                    </div>
                                )}
                            </div>
                            <button onClick={handleLogout} title="Logout" className="hover:text-red-500 transition-colors">
                                <svg viewBox="0 0 24 24" width="22" height="22" className="fill-current"><path d="M5,5V19H10V21H5c-1.1,0-2-0.9-2-2V5c0-1.1,0.9-2,2-2h5V5H5z M16.5,13l-3.3,3.3L14.6,17.7L21.3,11l-6.7-6.7l-1.4,1.4l3.3,3.3H9v2H16.5z"></path></svg>
                            </button>
                        </div>
                    </div>

                    {/* Search / Filter bar */}
                    <div className="bg-white px-4 py-2 border-b border-gray-100">
                        <div className="bg-[#f0f2f5] flex items-center px-4 py-1.5 rounded-lg">
                            <svg viewBox="0 0 24 24" width="20" height="20" className="fill-gray-500 mr-3"><path d="M15.009,13.805h-0.636l-0.22-0.22c0.789-0.918,1.264-2.11,1.264-3.411c0-2.858-2.316-5.174-5.174-5.174c-2.858,0-5.174,2.316-5.174,5.174c0,2.858,2.316,5.174,5.174,5.174c1.302,0,2.493-0.475,3.411-1.264l0.22,0.22v0.636l4.009,4.009l1.196-1.196L15.009,13.805z M10.243,13.805c-1.968,0-3.562-1.594-3.562-3.562s1.594-3.562,3.562-3.562s3.562,1.594,3.562,3.562S12.211,13.805,10.243,13.805z"></path></svg>
                            <input
                                type="text"
                                placeholder="Search or start new chat"
                                className="bg-transparent border-none focus:outline-none text-sm w-full py-1 h-8"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>

                    {/* Chat List */}
                    <div className="flex-1 overflow-y-auto">
                        <UserList
                            users={users.filter(user => user.username.toLowerCase().includes(searchTerm.toLowerCase()))}
                            currentUserId={currentUser._id}
                            selectedUser={selectedUser}
                            onSelectUser={handleSelectUser}
                        />
                    </div>
                </div>

                {/* Right Side: Chat Window */}
                <div className={`flex-1 flex flex-col h-full bg-[#f0f2f5] ${!selectedUser ? 'hidden md:flex' : 'flex'}`}>
                    {selectedUser && (
                        <div className="md:hidden absolute top-4 left-4 z-50">
                            <button
                                onClick={() => setSelectedUser(null)}
                                className="bg-white rounded-full p-2 shadow-lg text-gray-600 hover:text-whatsapp-teal"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                                </svg>
                            </button>
                        </div>
                    )}
                    <ChatWindow
                        currentUser={currentUser}
                        selectedUser={selectedUser}
                        messages={messages}
                        setMessages={setMessages}
                        refreshUserList={fetchUsers}
                    />
                </div>
            </div>
        </div>
    );
};

export default Chat;
