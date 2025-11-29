import React, { createContext, useContext, useState, ReactNode } from 'react';

interface Message {
  id: string;
  sender: string;
  content: string;
}

interface ChatContextType {
  messages: Message[];
  sendMessage: (message: string, sender: string) => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export const ChatProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [messages, setMessages] = useState<Message[]>([]);

  const sendMessage = (message: string, sender: string) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      sender,
      content: message,
    };
    setMessages((prevMessages) => [...prevMessages, newMessage]);
  };

  return (
    <ChatContext.Provider value={{ messages, sendMessage }}>
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = (): ChatContextType => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
};