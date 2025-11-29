import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api'; // Adjust the base URL as needed

export const sendMessage = async (message: string) => {
    try {
        const response = await axios.post(`${API_BASE_URL}/chat/send`, { message });
        return response.data;
    } catch (error) {
        console.error('Error sending message:', error);
        throw error;
    }
};

export const fetchChatHistory = async () => {
    try {
        const response = await axios.get(`${API_BASE_URL}/chat/history`);
        return response.data;
    } catch (error) {
        console.error('Error fetching chat history:', error);
        throw error;
    }
};