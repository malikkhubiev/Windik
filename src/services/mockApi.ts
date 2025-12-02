import type { Chat, Message } from '@/types';

const CURRENT_USER_ID = 'current-user';

// Генерируем список чатов
const generateChats = (): Chat[] => {
  const names = [
    'Алексей Иванов',
    'Мария Петрова',
    'Дмитрий Сидоров',
    'Анна Козлова',
    'Сергей Волков',
    'Елена Новикова',
    'Иван Смирнов',
    'Ольга Лебедева',
  ];

  return names.map((name, index) => ({
    id: `chat-${index + 1}`,
    name,
    avatar: `https://i.pravatar.cc/150?img=${index + 1}`,
  }));
};

// Генерируем сообщения для чата
const generateMessages = (chatId: string, count: number = 5000): Message[] => {
  const messages: Message[] = [];
  const now = Date.now();
  const authors = [
    { id: CURRENT_USER_ID, name: 'Вы' },
    { id: `user-${chatId}`, name: chatId.replace('chat-', 'Пользователь ') },
  ];

  for (let i = 0; i < count; i++) {
    const author = authors[i % 2];
    const timestamp = now - (count - i) * 60000; // каждое сообщение через минуту

    messages.push({
      id: `msg-${chatId}-${i}`,
      chatId,
      text: `Сообщение ${i + 1} в чате ${chatId}. Это тестовое сообщение для проверки виртуализации списка.`,
      authorId: author.id,
      authorName: author.name,
      timestamp,
    });
  }

  return messages;
};

// Хранилище сообщений
const messagesStore: Map<string, Message[]> = new Map();

// Инициализация данных
const chats = generateChats();
chats.forEach((chat) => {
  messagesStore.set(chat.id, generateMessages(chat.id));
});

// Обновляем последние сообщения в чатах
chats.forEach((chat) => {
  const messages = messagesStore.get(chat.id);
  if (messages && messages.length > 0) {
    const lastMessage = messages[messages.length - 1];
    chat.lastMessage = lastMessage.text;
    chat.lastMessageTime = lastMessage.timestamp;
  }
});

// WebSocket подписчики
type MessageCallback = (message: Message) => void;
const subscribers: Map<string, Set<MessageCallback>> = new Map();

// Имитация WebSocket - отправка сообщений каждые несколько секунд
const startWebSocketSimulation = () => {
  setInterval(() => {
    // Выбираем случайный чат
    const randomChat = chats[Math.floor(Math.random() * chats.length)];
    const chatMessages = messagesStore.get(randomChat.id);
    if (!chatMessages) return;

    // Создаем новое сообщение от собеседника
    const newMessage: Message = {
      id: `msg-${randomChat.id}-${Date.now()}`,
      chatId: randomChat.id,
      text: `Новое сообщение в ${randomChat.name} в ${new Date().toLocaleTimeString()}`,
      authorId: `user-${randomChat.id}`,
      authorName: randomChat.name,
      timestamp: Date.now(),
    };

    // Добавляем в хранилище
    chatMessages.push(newMessage);
    messagesStore.set(randomChat.id, chatMessages);

    // Обновляем последнее сообщение в чате (создаем новый объект, т.к. Redux state immutable)
    const chatIndex = chats.findIndex(c => c.id === randomChat.id);
    if (chatIndex !== -1) {
      chats[chatIndex] = {
        ...chats[chatIndex],
        lastMessage: newMessage.text,
        lastMessageTime: newMessage.timestamp,
      };
    }

    // Уведомляем подписчиков
    const callbacks = subscribers.get(randomChat.id);
    if (callbacks) {
      callbacks.forEach((callback) => callback(newMessage));
    }
  }, 5000 + Math.random() * 5000); // 5-10 секунд
};

// Запускаем симуляцию WebSocket
startWebSocketSimulation();

export const mockApi = {
  // Получить список чатов
  async getChats(): Promise<Chat[]> {
    // Имитация задержки сети
    await new Promise((resolve) => setTimeout(resolve, 500));
    return [...chats];
  },

  // Получить сообщения чата
  async getMessages(chatId: string): Promise<Message[]> {
    await new Promise((resolve) => setTimeout(resolve, 300));
    const messages = messagesStore.get(chatId);
    return messages ? [...messages] : [];
  },

  // Отправить сообщение
  async sendMessage(chatId: string, text: string): Promise<Message> {
    await new Promise((resolve) => setTimeout(resolve, 200));

    const newMessage: Message = {
      id: `msg-${chatId}-${Date.now()}`,
      chatId,
      text,
      authorId: CURRENT_USER_ID,
      authorName: 'Вы',
      timestamp: Date.now(),
    };

    const messages = messagesStore.get(chatId) || [];
    messages.push(newMessage);
    messagesStore.set(chatId, messages);

    // Обновляем последнее сообщение в чате (создаем новый объект, т.к. Redux state immutable)
    const chatIndex = chats.findIndex((c) => c.id === chatId);
    if (chatIndex !== -1) {
      chats[chatIndex] = {
        ...chats[chatIndex],
        lastMessage: text,
        lastMessageTime: newMessage.timestamp,
      };
    }

    return newMessage;
  },

  // Подписаться на новые сообщения в чате
  subscribeToMessages(chatId: string, callback: MessageCallback): () => void {
    if (!subscribers.has(chatId)) {
      subscribers.set(chatId, new Set());
    }
    subscribers.get(chatId)!.add(callback);

    // Возвращаем функцию отписки
    return () => {
      const callbacks = subscribers.get(chatId);
      if (callbacks) {
        callbacks.delete(callback);
        if (callbacks.size === 0) {
          subscribers.delete(chatId);
        }
      }
    };
  },
};

export { CURRENT_USER_ID };

