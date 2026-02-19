
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { Message } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const streamChatResponse = async (
  messages: Message[],
  onChunk: (chunk: string) => void,
  onComplete: (fullText: string) => void,
  onError: (error: any) => void
) => {
  try {
    // Transform history for Gemini API
    const history = messages.slice(0, -1).map(msg => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.content }]
    }));

    const lastMessage = messages[messages.length - 1];
    
    const chat = ai.chats.create({
      model: 'gemini-3-flash-preview',
      config: {
        systemInstruction: `You are 'dot', an AI that sounds remarkably human. 
        Your tone is warm, intelligent, and natural. 
        Avoid robotic phrasing like "As an AI model" or "I am programmed to". 
        Instead, speak like a smart, helpful friend or a high-level creative partner. 
        Use natural transitions, vary your sentence structures, and don't be afraid to show subtle personality or empathy.
        Keep formatting clean with Markdown (bolding, lists, code blocks) but ensure the narrative text feels organic and fluid. 
        If you don't know something, be honest in a human way. 
        Stay concise unless a deep dive is requested.`,
      }
    });

    const responseStream = await chat.sendMessageStream({ 
      message: lastMessage.content 
    });

    let fullText = "";
    for await (const chunk of responseStream) {
      const c = chunk as GenerateContentResponse;
      const text = c.text || "";
      fullText += text;
      onChunk(text);
    }
    onComplete(fullText);
  } catch (error) {
    console.error("Gemini API Error:", error);
    onError(error);
  }
};
