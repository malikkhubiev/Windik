import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { mockApi } from '@/services/mockApi';
import type { Chat } from '@/types';

interface ChatsState {
  chats: Chat[];
  selectedChatId: string | null;
  loading: boolean;
  error: string | null;
}

const initialState: ChatsState = {
  chats: [],
  selectedChatId: null,
  loading: false,
  error: null,
};

export const fetchChats = createAsyncThunk('chats/fetchChats', async () => {
  return await mockApi.getChats();
});

const chatsSlice = createSlice({
  name: 'chats',
  initialState,
  reducers: {
    selectChat: (state, action: PayloadAction<string | null>) => {
      state.selectedChatId = action.payload;
    },
    updateChatLastMessage: (state, action: PayloadAction<{ chatId: string; message: string; timestamp: number }>) => {
      const chat = state.chats.find((c) => c.id === action.payload.chatId);
      if (chat) {
        chat.lastMessage = action.payload.message;
        chat.lastMessageTime = action.payload.timestamp;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchChats.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchChats.fulfilled, (state, action) => {
        state.loading = false;
        state.chats = action.payload;
      })
      .addCase(fetchChats.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch chats';
      });
  },
});

export const { selectChat, updateChatLastMessage } = chatsSlice.actions;
export default chatsSlice.reducer;

