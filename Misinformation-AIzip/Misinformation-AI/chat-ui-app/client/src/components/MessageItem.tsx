import React from 'react';

interface MessageItemProps {
  sender: string;
  content: string;
  timestamp: string;
}

const MessageItem: React.FC<MessageItemProps> = ({ sender, content, timestamp }) => {
  return (
    <div className="message-item">
      <div className="message-header">
        <span className="message-sender">{sender}</span>
        <span className="message-timestamp">{timestamp}</span>
      </div>
      <div className="message-content">{content}</div>
    </div>
  );
};

export default MessageItem;