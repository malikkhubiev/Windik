export interface Chat {
  id: string;
  name: string;
  avatar: string;
  lastMessage?: string;
  lastMessageTime?: number;
}

export interface Message {
  id: string;
  chatId: string;
  text: string;
  authorId: string;
  authorName: string;
  timestamp: number;
  isOptimistic?: boolean;
}

export interface User {
  id: string;
  name: string;
}

