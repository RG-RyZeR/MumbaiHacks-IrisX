import { Request, Response } from 'express';
import { AIService } from '../services/aiService';

export class ChatController {
    private aiService: AIService;

    constructor() {
        this.aiService = new AIService();
    }

    public async sendMessage(req: Request, res: Response): Promise<void> {
        const { message } = req.body;
        try {
            const response = await this.aiService.processMessage(message);
            res.status(200).json({ response });
        } catch (error) {
            res.status(500).json({ error: 'Failed to process message' });
        }
    }

    public async getMessages(req: Request, res: Response): Promise<void> {
        try {
            const messages = await this.aiService.getChatHistory();
            res.status(200).json({ messages });
        } catch (error) {
            res.status(500).json({ error: 'Failed to retrieve messages' });
        }
    }
}