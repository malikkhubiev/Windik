import messagesReducer, {
  fetchMessages,
  sendMessage,
  addMessage,
  addOptimisticMessage,
} from '../messagesSlice';
import { mockApi } from '@/services/mockApi';

jest.mock('@/services/mockApi');

describe('messagesSlice', () => {
  const initialState = {
    messagesByChat: {},
    loading: {},
    error: {},
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('должен возвращать начальное состояние', () => {
    expect(messagesReducer(undefined, { type: 'unknown' })).toEqual(initialState);
  });

  it('должен обрабатывать addMessage', () => {
    const message = {
      id: 'msg-1',
      chatId: 'chat-1',
      text: 'Тестовое сообщение',
      authorId: 'user-1',
      authorName: 'Пользователь',
      timestamp: Date.now(),
    };

    const actual = messagesReducer(initialState, addMessage(message));
    expect(actual.messagesByChat['chat-1']).toContainEqual(message);
  });

  it('должен обрабатывать addOptimisticMessage', () => {
    const message = {
      id: 'msg-1',
      chatId: 'chat-1',
      text: 'Тестовое сообщение',
      authorId: 'user-1',
      authorName: 'Пользователь',
      timestamp: Date.now(),
      isOptimistic: true,
    };

    const actual = messagesReducer(initialState, addOptimisticMessage(message));
    expect(actual.messagesByChat['chat-1']).toContainEqual(message);
  });

  it('должен обрабатывать fetchMessages.pending', () => {
    const action = {
      type: fetchMessages.pending.type,
      meta: { arg: 'chat-1' },
    };
    const state = messagesReducer(initialState, action);
    expect(state.loading['chat-1']).toBe(true);
    expect(state.error['chat-1']).toBeNull();
  });

  it('должен обрабатывать fetchMessages.fulfilled', async () => {
    const mockMessages = [
      {
        id: 'msg-1',
        chatId: 'chat-1',
        text: 'Сообщение 1',
        authorId: 'user-1',
        authorName: 'Пользователь',
        timestamp: Date.now(),
      },
    ];

    (mockApi.getMessages as jest.Mock).mockResolvedValue(mockMessages);

    const thunk = fetchMessages('chat-1');
    const dispatch = jest.fn();
    const getState = jest.fn();

    await thunk(dispatch, getState, undefined);

    // Получаем fulfilled action из вызовов dispatch
    const fulfilledAction = dispatch.mock.calls.find(
      (call) => call[0].type === fetchMessages.fulfilled.type
    )?.[0];

    expect(fulfilledAction).toBeDefined();
    
    const state = messagesReducer(initialState, fulfilledAction!);
    expect(state.loading['chat-1']).toBe(false);
    expect(state.messagesByChat['chat-1']).toEqual(mockMessages);
  });
});

