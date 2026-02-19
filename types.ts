
export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: number;
  attachments?: string[]; // base64 strings
}

export interface ChatThread {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
}
