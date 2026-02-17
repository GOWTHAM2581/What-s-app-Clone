import React, { useState, useEffect, useRef } from 'react';
import MessageBubble from './MessageBubble';
import { sendMessage, getConversation, clearConversation } from '../api/api';
import { sendSocketMessage } from '../socket/socket';

const ChatWindow = ({ currentUser, selectedUser, messages, setMessages, refreshUserList }) => {
    const [inputText, setInputText] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [showMenu, setShowMenu] = useState(false);
    const messagesEndRef = useRef(null);
    const inputRef = useRef(null);
    const menuRef = useRef(null);

    // Close menu when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setShowMenu(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleClearChat = async () => {
        if (!window.confirm('Are you sure you want to clear all messages in this chat? This cannot be undone.')) {
            setShowMenu(false);
            return;
        }

        try {
            await clearConversation(currentUser._id, selectedUser._id);
            setMessages([]);
            setShowMenu(false);
            if (refreshUserList) {
                refreshUserList();
            }
        } catch (error) {
            console.error('Error clearing chat:', error);
            alert('Failed to clear chat. Please try again.');
        }
    };

    // ... rest of existing functions (scrollToBottom, loadConversation, handleSendMessage, handleKeyPress)
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    useEffect(() => {
        if (selectedUser && currentUser) {
            loadConversation();
        }
    }, [selectedUser, currentUser]);

    const loadConversation = async () => {
        if (!selectedUser || !currentUser) return;
        setIsLoading(true);
        try {
            const conversation = await getConversation(currentUser._id, selectedUser._id);
            setMessages(conversation);
        } catch (error) {
            console.error('Error loading conversation:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!inputText.trim() || !selectedUser) return;
        const messageText = inputText.trim();
        setInputText('');
        try {
            const savedMessage = await sendMessage(currentUser._id, selectedUser._id, messageText);
            sendSocketMessage(savedMessage);
        } catch (error) {
            console.error('Error sending message:', error);
            setInputText(messageText);
            alert('Failed to send message. Please try again.');
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage(e);
        }
    };

    if (!selectedUser) {
        // ... Selection view remains same
        return (
            <div className="flex flex-col items-center justify-center h-full bg-chat-bg">
                <div className="text-center px-8">
                    <div className="w-64 h-64 mx-auto mb-8 bg-gradient-to-br from-whatsapp-teal to-whatsapp-dark rounded-full flex items-center justify-center">
                        <svg className="w-32 h-32 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                        </svg>
                    </div>
                    <h2 className="text-3xl font-semibold text-gray-700 mb-4">WhatsApp Web Clone</h2>
                    <p className="text-gray-500 text-lg">Select a user from the left panel to start chatting</p>
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-full bg-[#efeae2] relative overflow-hidden">
            <div className="absolute inset-0 opacity-40 pointer-events-none" style={{ backgroundImage: "url('https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png')" }}></div>

            {/* Chat Header */}
            <div className="bg-[#f0f2f5] px-4 py-2 flex items-center justify-between z-20 border-l border-gray-300 shadow-sm relative">
                <div className="flex items-center">
                    <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center text-white font-semibold mr-3 ml-2 md:ml-0">
                        {selectedUser.username.charAt(0).toUpperCase()}
                    </div>
                    <div>
                        <h2 className="font-medium text-[#111b21]">{selectedUser.username}</h2>
                        <p className="text-[13px] text-gray-500">online</p>
                    </div>
                </div>
                <div className="flex items-center gap-5 text-gray-500 mr-2 relative">
                    <button className="hover:text-gray-700 transition-colors">
                        <svg viewBox="0 0 24 24" width="24" height="24" className="fill-current"><path d="M15.9,14.3H15L14.7,14c1-1.1,1.6-2.7,1.6-4.3c0-3.7-3-6.7-6.7-6.7S3,6,3,9.7s3,6.7,6.7,6.7c1.6,0,3.2-0.6,4.3-1.6l0.3,0.3v0.9 l5.1,5.1l1.5-1.5L15.9,14.3z M9.7,14.3c-2.6,0-4.6-2.1-4.6-4.6s2.1-4.6,4.6-4.6s4.6,2.1,4.6,4.6S12.3,14.3,9.7,14.3z"></path></svg>
                    </button>
                    <div className="relative" ref={menuRef}>
                        <button
                            onClick={() => setShowMenu(!showMenu)}
                            className={`hover:text-gray-700 transition-colors p-1 rounded-full ${showMenu ? 'bg-gray-200 text-gray-800' : ''}`}
                        >
                            <svg viewBox="0 0 24 24" width="24" height="24" className="fill-current"><path d="M12,7c1.104,0,2-0.896,2-2c0-1.104-0.896-2-2-2S10,3.896,10,5C10,6.104,10.896,7,12,7z M12,10c-1.104,0-2,0.896-2,2 c0,1.104,0.896,2,2,2s2-0.896,2-2C14,10.896,13.104,10,12,10z M12,17c-1.104,0-2,0.896-2,2c0,1.104,0.896,2,2,2s2-0.896,2-2 C14,17.896,13.104,17,12,17z"></path></svg>
                        </button>

                        {showMenu && (
                            <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50 border border-gray-100 animate-in fade-in zoom-in-95 duration-100 origin-top-right">
                                <button
                                    onClick={handleClearChat}
                                    className="block w-full text-left px-4 py-3 text-sm text-[#111b21] hover:bg-[#f5f6f6] transition-colors"
                                >
                                    Clear chat
                                </button>
                                <button
                                    onClick={() => setShowMenu(false)}
                                    className="block w-full text-left px-4 py-3 text-sm text-[#111b21] hover:bg-[#f5f6f6] transition-colors"
                                >
                                    Contact info
                                </button>
                                <button
                                    onClick={handleClearChat}
                                    className="block w-full text-left px-4 py-3 text-sm text-red-500 hover:bg-[#f5f6f6] transition-colors"
                                >
                                    Delete chat
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto px-4 py-4 z-10 custom-scrollbar">
                {isLoading ? (
                    <div className="flex items-center justify-center h-full">
                        <div className="bg-white px-4 py-2 rounded-lg shadow text-gray-500 text-sm">Loading messages...</div>
                    </div>
                ) : messages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full opacity-60">
                        <div className="bg-[#fff9c2] px-4 py-2 rounded-lg shadow-sm border border-[#e1d9b1] text-[13px] text-gray-700 max-w-[80%] text-center italic">
                            Messages are end-to-end encrypted. No one outside of this chat can read them.
                        </div>
                    </div>
                ) : (
                    <div className="flex flex-col gap-1">
                        {messages.map((message) => (
                            <MessageBubble
                                key={message._id}
                                message={message}
                                currentUserId={currentUser._id}
                            />
                        ))}
                        <div ref={messagesEndRef} />
                    </div>
                )}
            </div>

            {/* Input Area */}
            <div className="bg-[#f0f2f5] px-4 py-2 z-10 flex items-center gap-3">
                <button className="text-gray-500 hover:text-gray-700">
                    <svg viewBox="0 0 24 24" width="24" height="24" className="fill-current"><path d="M11.532,18.067l-2.072-2.112c-0.347-0.353-0.347-0.925,0-1.278l3.189-3.242c0.347-0.353,0.91-0.353,1.258,0 l3.189,3.242c0.347,0.353,0.347,0.925,0,1.278l-2.072,2.112c-0.347,0.353-0.91,0.353-1.258,0l-0.569-0.579 c-0.101-0.103-0.266-0.103-0.368,0l-0.569,0.579C12.441,18.421,11.879,18.421,11.532,18.067z M11.532,7.933l-2.072-2.112 c-0.347-0.353-0.347-0.925,0-1.278l3.189-3.242c0.347-0.353,0.91-0.353,1.258,0l3.189,3.242c0.347,0.353,0.347,0.925,0,1.278 l-2.072,2.112c-0.347,0.353-0.91,0.353-1.258,0l-0.569-0.579c-0.101-0.103-0.266-0.103-0.368,0l-0.569,0.579 C12.441,7.579,11.879,7.579,11.532,7.933z"></path></svg>
                </button>
                <form onSubmit={handleSendMessage} className="flex-1 flex items-center gap-3">
                    <div className="flex-1 bg-white rounded-lg px-4 py-2 flex items-center shadow-sm">
                        <input
                            ref={inputRef}
                            type="text"
                            value={inputText}
                            onChange={(e) => setInputText(e.target.value)}
                            onKeyPress={handleKeyPress}
                            placeholder="Type a message"
                            className="w-full bg-transparent focus:outline-none text-[15px] text-[#111b21]"
                        />
                    </div>
                    {inputText.trim() ? (
                        <button type="submit" className="text-gray-500 hover:text-whatsapp-teal transition-colors flex-shrink-0">
                            <svg viewBox="0 0 24 24" width="24" height="24" className="fill-current"><path d="M1.101,21.757L23.8,12.028L1.101,2.3l0.011,7.912l13.623,1.816L1.112,13.845L1.101,21.757z"></path></svg>
                        </button>
                    ) : (
                        <button type="button" className="text-gray-500 hover:text-gray-700 flex-shrink-0">
                            <svg viewBox="0 0 24 24" width="24" height="24" className="fill-current"><path d="M11.999,14.942c2.003,0,3.623-1.619,3.623-3.623V4.747c0-2.003-1.619-3.623-3.623-3.623c-2.003,0-3.623,1.619-3.623,3.623v6.571 C8.376,13.323,9.996,14.942,11.999,14.942z M18.57,11.455c-0.414,0-0.75,0.336-0.75,0.75c0,3.292-2.677,5.97-5.97,5.97 c-3.292,0-5.97-2.677-5.97-5.97c0-0.414-0.336-0.75-0.75-0.75s-0.75,0.336-0.75,0.75c0,3.842,2.89,7.019,6.621,7.443v2.134h-1.644 c-0.414,0-0.75,0.336-0.75,0.75s0.336,0.75,0.75,0.75h4.787c0.414,0,0.75-0.336,0.75-0.75s-0.336-0.75-0.75-0.75h-1.643v-2.134 c3.731-0.423,6.621-3.601,6.621-7.443C19.32,11.791,18.984,11.455,18.57,11.455z"></path></svg>
                        </button>
                    )}
                </form>
            </div>
        </div>
    );
};

export default ChatWindow;
