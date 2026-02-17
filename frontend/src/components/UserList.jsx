import React from 'react';

const UserList = ({ users, currentUserId, selectedUser, onSelectUser }) => {
    // Filter out current user from the list
    const otherUsers = users.filter(user => user._id !== currentUserId);

    const formatLastMessageTime = (timestamp) => {
        if (!timestamp) return '';
        const date = new Date(timestamp);
        const now = new Date();

        // If today, show time
        if (date.toDateString() === now.toDateString()) {
            return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        }

        // Otherwise show date
        return date.toLocaleDateString();
    };

    if (otherUsers.length === 0) {
        return (
            <div className="flex items-center justify-center h-full text-gray-500 px-4 text-center">
                <p>No other users available. Open another tab and login with a different username to start chatting!</p>
            </div>
        );
    }

    return (
        <div className="overflow-y-auto h-full">
            {otherUsers.map((user) => (
                <div
                    key={user._id}
                    onClick={() => onSelectUser(user)}
                    className={`flex items-center px-3 py-3 cursor-pointer border-b border-gray-100 transition-all ${selectedUser?._id === user._id ? 'bg-[#f0f2f5]' : 'bg-white hover:bg-[#f5f6f6]'
                        }`}
                >
                    {/* Avatar */}
                    <div className="w-12 h-12 rounded-full bg-gray-300 flex items-center justify-center text-white font-semibold text-lg mr-3 flex-shrink-0">
                        {user.username.charAt(0).toUpperCase()}
                    </div>

                    {/* User Info */}
                    <div className="flex-1 min-w-0 pr-2">
                        <div className="flex justify-between items-baseline">
                            <h3 className="font-normal text-[17px] text-[#111b21] truncate">
                                {user.username}
                            </h3>
                            <span className={`text-[12px] ${user.unreadCount > 0 ? 'text-whatsapp-green font-medium' : 'text-gray-500'}`}>
                                {formatLastMessageTime(user.lastMessage?.createdAt)}
                            </span>
                        </div>
                        <div className="flex justify-between items-center mt-0.5">
                            <p className={`text-[14px] truncate leading-tight flex-1 ${user.unreadCount > 0 ? 'text-[#111b21] font-medium' : 'text-gray-500'}`}>
                                {user.lastMessage ? user.lastMessage.text : 'No messages yet'}
                            </p>
                            {user.unreadCount > 0 && (
                                <span className="bg-whatsapp-green text-white text-[12px] font-bold min-w-[20px] h-[20px] rounded-full flex items-center justify-center px-1 animate-in zoom-in-50 duration-200">
                                    {user.unreadCount}
                                </span>
                            )}
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default UserList;
