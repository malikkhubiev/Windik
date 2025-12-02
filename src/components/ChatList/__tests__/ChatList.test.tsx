import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { ChatList } from '../ChatList';
import chatsReducer from '@/store/slices/chatsSlice';
import messagesReducer from '@/store/slices/messagesSlice';
import { fetchChats } from '@/store/slices/chatsSlice';
import { mockApi } from '@/services/mockApi';

jest.mock('@/services/mockApi');

const createMockStore = (initialState = {}) => {
  return configureStore({
    reducer: {
      chats: chatsReducer,
      messages: messagesReducer,
    },
    preloadedState: initialState,
  });
};

describe('ChatList', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('отображает индикатор загрузки при загрузке чатов', () => {
    const store = createMockStore({
      chats: {
        chats: [],
        selectedChatId: null,
        loading: true,
        error: null,
      },
    });

    render(
      <Provider store={store}>
        <ChatList />
      </Provider>
    );

    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('отображает список чатов после загрузки', async () => {
    const mockChats = [
      {
        id: 'chat-1',
        name: 'Тестовый чат',
        avatar: 'https://example.com/avatar.jpg',
        lastMessage: 'Последнее сообщение',
        lastMessageTime: Date.now(),
      },
    ];

    (mockApi.getChats as jest.Mock).mockResolvedValue(mockChats);

    const store = createMockStore({
      chats: {
        chats: mockChats,
        selectedChatId: null,
        loading: false,
        error: null,
      },
    });

    render(
      <Provider store={store}>
        <ChatList />
      </Provider>
    );

    await waitFor(() => {
      expect(screen.getByText('Тестовый чат')).toBeInTheDocument();
    });
  });

  it('выделяет выбранный чат', async () => {
    const mockChats = [
      {
        id: 'chat-1',
        name: 'Тестовый чат',
        avatar: 'https://example.com/avatar.jpg',
        lastMessage: 'Последнее сообщение',
        lastMessageTime: Date.now(),
      },
    ];

    const store = createMockStore({
      chats: {
        chats: mockChats,
        selectedChatId: 'chat-1',
        loading: false,
        error: null,
      },
    });

    const { container } = render(
      <Provider store={store}>
        <ChatList />
      </Provider>
    );

    // Проверяем, что элемент с текстом находится внутри элемента с классом Mui-selected
    const chatText = screen.getByText('Тестовый чат');
    const selectedItem = container.querySelector('.Mui-selected');
    expect(selectedItem).toBeInTheDocument();
    expect(selectedItem).toContainElement(chatText);
  });

  it('отображает ошибку при неудачной загрузке', () => {
    const store = createMockStore({
      chats: {
        chats: [],
        selectedChatId: null,
        loading: false,
        error: 'Ошибка загрузки',
      },
    });

    render(
      <Provider store={store}>
        <ChatList />
      </Provider>
    );

    expect(screen.getByText('Ошибка загрузки')).toBeInTheDocument();
  });
});

