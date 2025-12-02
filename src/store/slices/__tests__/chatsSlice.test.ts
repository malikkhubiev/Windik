import chatsReducer, { fetchChats, selectChat, updateChatLastMessage } from '../chatsSlice';
import { mockApi } from '@/services/mockApi';

jest.mock('@/services/mockApi');

describe('chatsSlice', () => {
  const initialState = {
    chats: [],
    selectedChatId: null,
    loading: false,
    error: null,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('должен возвращать начальное состояние', () => {
    expect(chatsReducer(undefined, { type: 'unknown' })).toEqual(initialState);
  });

  it('должен обрабатывать selectChat', () => {
    const actual = chatsReducer(initialState, selectChat('chat-1'));
    expect(actual.selectedChatId).toEqual('chat-1');
  });

  it('должен обрабатывать updateChatLastMessage', () => {
    const stateWithChats = {
      ...initialState,
      chats: [
        {
          id: 'chat-1',
          name: 'Тестовый чат',
          avatar: 'https://example.com/avatar.jpg',
        },
      ],
    };

    const actual = chatsReducer(
      stateWithChats,
      updateChatLastMessage({
        chatId: 'chat-1',
        message: 'Новое сообщение',
        timestamp: Date.now(),
      })
    );

    expect(actual.chats[0].lastMessage).toEqual('Новое сообщение');
  });

  it('должен обрабатывать fetchChats.pending', () => {
    const action = { type: fetchChats.pending.type };
    const state = chatsReducer(initialState, action);
    expect(state.loading).toBe(true);
    expect(state.error).toBeNull();
  });

  it('должен обрабатывать fetchChats.fulfilled', async () => {
    const mockChats = [
      {
        id: 'chat-1',
        name: 'Тестовый чат',
        avatar: 'https://example.com/avatar.jpg',
      },
    ];

    (mockApi.getChats as jest.Mock).mockResolvedValue(mockChats);

    const thunk = fetchChats();
    const dispatch = jest.fn();
    const getState = jest.fn();

    await thunk(dispatch, getState, undefined);

    // Получаем fulfilled action из вызовов dispatch
    const fulfilledAction = dispatch.mock.calls.find(
      (call) => call[0].type === fetchChats.fulfilled.type
    )?.[0];

    expect(fulfilledAction).toBeDefined();
    
    const state = chatsReducer(initialState, fulfilledAction!);
    expect(state.loading).toBe(false);
    expect(state.chats).toEqual(mockChats);
  });
});

