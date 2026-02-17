import React from 'react';

const MessageBubble = ({ message, currentUserId }) => {
    const isSent = message.senderId === currentUserId;

    const formatTime = (timestamp) => {
        const date = new Date(timestamp);
        const hours = date.getHours().toString().padStart(2, '0');
        const minutes = date.getMinutes().toString().padStart(2, '0');
        return `${hours}:${minutes}`;
    };

    return (
        <div className={`flex ${isSent ? 'justify-end' : 'justify-start'} mb-1`}>
            <div
                className={`max-w-[85%] md:max-w-[65%] rounded-lg px-2.5 py-1.5 shadow-sm relative ${isSent
                    ? 'bg-[#d9fdd3] text-[#111b21]'
                    : 'bg-white text-[#111b21]'
                    }`}
            >
                <div className="flex flex-wrap items-end gap-2 pr-1">
                    <p className="text-[14.2px] break-words whitespace-pre-wrap leading-tight">{message.text}</p>
                    <div className="ml-auto -mb-0.5 flex items-center">
                        <span className="text-[11px] text-gray-500 uppercase">
                            {formatTime(message.createdAt)}
                        </span>
                        {isSent && (
                            <span className={`ml-1 font-bold text-[15px] leading-none ${message.isRead ? 'text-[#53bdeb]' : 'text-gray-400'}`}>
                                ✓✓
                            </span>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MessageBubble;
