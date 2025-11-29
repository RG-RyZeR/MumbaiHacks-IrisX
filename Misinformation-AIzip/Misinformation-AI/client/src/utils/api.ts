import axios from "axios";
import { ChatMessage, VerificationResult } from "../types";

const API_URL = "/api";

export async function sendChatMessage(text: string): Promise<{ reply: string; verification: VerificationResult }> {
  const response = await axios.post(`${API_URL}/chat`, { text });
  return response.data;
}
