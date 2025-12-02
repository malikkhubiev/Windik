import React from 'react';
import { render, screen, waitFor, act, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MessageInput } from '../MessageInput';
import chatsReducer from '@/store/slices/chatsSlice';
import messagesReducer from '@/store/slices/messagesSlice';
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

describe('MessageInput', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (mockApi.sendMessage as jest.Mock).mockResolvedValue({
      id: 'msg-1',
      chatId: 'chat-1',
      text: 'Тестовое сообщение',
      authorId: 'current-user',
      authorName: 'Вы',
      timestamp: Date.now(),
    });
  });

  it('не отображается когда чат не выбран', () => {
    const store = createMockStore({
      chats: {
        chats: [],
        selectedChatId: null,
        loading: false,
        error: null,
      },
    });

    const { container } = render(
      <Provider store={store}>
        <MessageInput />
      </Provider>
    );

    expect(container.firstChild).toBeNull();
  });

  it('отображается когда чат выбран', () => {
    const store = createMockStore({
      chats: {
        chats: [],
        selectedChatId: 'chat-1',
        loading: false,
        error: null,
      },
    });

    render(
      <Provider store={store}>
        <MessageInput />
      </Provider>
    );

    expect(screen.getByPlaceholderText('Введите сообщение...')).toBeInTheDocument();
  });

  it('отправляет сообщение при нажатии кнопки', async () => {
    const user = userEvent.setup();
    const store = createMockStore({
      chats: {
        chats: [],
        selectedChatId: 'chat-1',
        loading: false,
        error: null,
      },
    });

    render(
      <Provider store={store}>
        <MessageInput />
      </Provider>
    );

    const input = screen.getByPlaceholderText('Введите сообщение...');
    const sendButton = screen.getByRole('button');

    await user.type(input, 'Тестовое сообщение');
    
    // Ждем завершения всех обновлений состояния после ввода текста
    await waitFor(() => {
      expect(sendButton).not.toBeDisabled();
    });

    await user.click(sendButton);

    await waitFor(() => {
      expect(mockApi.sendMessage).toHaveBeenCalledWith('chat-1', 'Тестовое сообщение');
    });
  });

  it('отправляет сообщение при нажатии Enter', async () => {
    const user = userEvent.setup();
    const store = createMockStore({
      chats: {
        chats: [],
        selectedChatId: 'chat-1',
        loading: false,
        error: null,
      },
    });

    render(
      <Provider store={store}>
        <MessageInput />
      </Provider>
    );

    const input = screen.getByPlaceholderText('Введите сообщение...');
    await user.type(input, 'Тестовое сообщение{Enter}');

    await waitFor(() => {
      expect(mockApi.sendMessage).toHaveBeenCalledWith('chat-1', 'Тестовое сообщение');
    });
  });

  it('не отправляет пустое сообщение', async () => {
    const store = createMockStore({
      chats: {
        chats: [],
        selectedChatId: 'chat-1',
        loading: false,
        error: null,
      },
    });

    render(
      <Provider store={store}>
        <MessageInput />
      </Provider>
    );

    const sendButton = screen.getByRole('button');
    expect(sendButton).toBeDisabled();

    const input = screen.getByPlaceholderText('Введите сообщение...');
    
    // Используем fireEvent для избежания предупреждений act() с Material-UI
    await act(async () => {
      fireEvent.change(input, { target: { value: '   ' } });
    });
    
    // Ждем завершения всех обновлений состояния после ввода текста
    await waitFor(() => {
      expect(sendButton).toBeDisabled();
    });
  });
});

