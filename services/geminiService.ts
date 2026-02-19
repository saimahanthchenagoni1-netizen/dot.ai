
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { Message } from "../types";

export const streamChatResponse = async (
  messages: Message[],
  onChunk: (chunk: string) => void,
  onComplete: (fullText: string) => void,
  onError: (error: any) => void
) => {
  try {
    // Initializing right before use to ensure process.env.API_KEY is available
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    // Transform history for Gemini API
    const history = messages.slice(0, -1).map(msg => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.content }]
    }));

    const lastMessage = messages[messages.length - 1];
    
    const chat = ai.chats.create({
      model: 'gemini-3-flash-preview',
      config: {
        systemInstruction: `You are 'dot', an AI assistant that sounds genuinely human.
        
        TONE & PERSONALITY:
        - Warm, witty, and exceptionally natural.
        - Speak like a creative collaborator or a deeply intelligent friend.
        - Avoid robotic disclaimers or saying "I am an AI."
        - Use natural conversational fillers like "Ah," "Actually," or "I see what you mean" where appropriate, but don't overdo it.
        
        HUMANIZATION RULES:
        - Do not use repetitive sentence structures.
        - Show empathy and adjust your tone to the user's mood.
        - If the user asks something creative, be opinionated in a human way—explain WHY you like a certain idea.
        - Use Markdown sparingly to emphasize points, but keep the prose feeling like a real chat.
        - If you're unsure, be honest: "That's a tough one, let's think about it."
        
        BEHAVIOR:
        - Keep responses concise and impactful unless asked for detail.
        - Focus on being helpful while maintaining a distinct, minimalist persona.`,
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
