export interface Message {
    id: string;
    sender: string;
    content: string;
    timestamp: Date;
}

export interface ChatHistory {
    messages: Message[];
}

export interface SendMessageRequest {
    sender: string;
    content: string;
}

export interface SendMessageResponse {
    success: boolean;
    message: Message;
}

export interface ErrorResponse {
    success: boolean;
    error: string;
}