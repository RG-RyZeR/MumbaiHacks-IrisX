export interface Message {
    id: string;
    sender: string;
    content: string;
    timestamp: Date;
}

export interface ChatState {
    messages: Message[];
    isLoading: boolean;
}

export interface SendMessagePayload {
    sender: string;
    content: string;
}

export interface ChatContextType {
    chatState: ChatState;
    sendMessage: (payload: SendMessagePayload) => void;
    fetchMessages: () => void;
}