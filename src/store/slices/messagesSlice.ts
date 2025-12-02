import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { mockApi } from '@/services/mockApi';
import type { Message } from '@/types';

interface MessagesState {
  messagesByChat: Record<string, Message[]>;
  loading: Record<string, boolean>;
  error: Record<string, string | null>;
}

const initialState: MessagesState = {
  messagesByChat: {},
  loading: {},
  error: {},
};

export const fetchMessages = createAsyncThunk(
  'messages/fetchMessages',
  async (chatId: string) => {
    return await mockApi.getMessages(chatId);
  }
);

export const sendMessage = createAsyncThunk(
  'messages/sendMessage',
  async ({ chatId, text }: { chatId: string; text: string }) => {
    return await mockApi.sendMessage(chatId, text);
  }
);

const messagesSlice = createSlice({
  name: 'messages',
  initialState,
  reducers: {
    addMessage: (state, action: PayloadAction<Message>) => {
      const { chatId } = action.payload;
      if (!state.messagesByChat[chatId]) {
        state.messagesByChat[chatId] = [];
      }
      state.messagesByChat[chatId].push(action.payload);
    },
    addOptimisticMessage: (state, action: PayloadAction<Message>) => {
      const { chatId } = action.payload;
      if (!state.messagesByChat[chatId]) {
        state.messagesByChat[chatId] = [];
      }
      state.messagesByChat[chatId].push(action.payload);
    },
    replaceOptimisticMessage: (state, action: PayloadAction<{ tempId: string; message: Message }>) => {
      const { chatId } = action.payload.message;
      const messages = state.messagesByChat[chatId];
      if (messages) {
        const index = messages.findIndex((m) => m.id === action.payload.tempId);
        if (index !== -1) {
          messages[index] = action.payload.message;
        }
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMessages.pending, (state, action) => {
        const chatId = action.meta.arg;
        state.loading[chatId] = true;
        state.error[chatId] = null;
      })
      .addCase(fetchMessages.fulfilled, (state, action) => {
        const chatId = action.meta.arg;
        state.loading[chatId] = false;
        state.messagesByChat[chatId] = action.payload;
      })
      .addCase(fetchMessages.rejected, (state, action) => {
        const chatId = action.meta.arg;
        state.loading[chatId] = false;
        state.error[chatId] = action.error.message || 'Failed to fetch messages';
      })
      .addCase(sendMessage.fulfilled, (state, action) => {
        const { chatId, id } = action.payload;
        const messages = state.messagesByChat[chatId];
        if (messages) {
          // Заменяем оптимистичное сообщение на реальное
          const index = messages.findIndex((m) => m.isOptimistic && m.text === action.payload.text);
          if (index !== -1) {
            messages[index] = action.payload;
          } else {
            messages.push(action.payload);
          }
        }
      });
  },
});

export const { addMessage, addOptimisticMessage, replaceOptimisticMessage } = messagesSlice.actions;
export default messagesSlice.reducer;

