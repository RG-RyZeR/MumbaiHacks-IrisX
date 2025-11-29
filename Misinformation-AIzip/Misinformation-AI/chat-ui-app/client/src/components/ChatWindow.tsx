import React from 'react';
import { useChat } from '../hooks/useChat';
import MessageItem from './MessageItem';
import Composer from './Composer';

const ChatWindow: React.FC = () => {
    const { messages } = useChat();

    return (
        <div className="chat-window">
            <div className="messages">
                {messages.map((message, index) => (
                    <MessageItem key={index} message={message} />
                ))}
            </div>
            <Composer />
        </div>
    );
};

export default ChatWindow;