import React, { useEffect } from 'react';
import { Box, Container, Grid, Paper } from '@mui/material';
import { useAppDispatch } from '@/store/hooks';
import { fetchChats } from '@/store/slices/chatsSlice';
import { fetchMessages } from '@/store/slices/messagesSlice';
import { addMessage } from '@/store/slices/messagesSlice';
import { updateChatLastMessage } from '@/store/slices/chatsSlice';
import { mockApi } from '@/services/mockApi';
import { ChatList } from '../ChatList/ChatList';
import { MessageList } from '../MessageList/MessageList';
import { MessageInput } from '../MessageInput/MessageInput';
import { useAppSelector } from '@/store/hooks';

export const App: React.FC = () => {
  const dispatch = useAppDispatch();
  const { selectedChatId, chats } = useAppSelector((state) => state.chats);
  const selectedChat = chats.find((chat) => chat.id === selectedChatId);

  // Загружаем чаты при монтировании
  useEffect(() => {
    dispatch(fetchChats());
  }, [dispatch]);

  // Загружаем сообщения при выборе чата
  useEffect(() => {
    if (selectedChatId) {
      dispatch(fetchMessages(selectedChatId));

      // Подписываемся на новые сообщения через WebSocket
      const unsubscribe = mockApi.subscribeToMessages(selectedChatId, (message) => {
        dispatch(addMessage(message));
        dispatch(updateChatLastMessage({
          chatId: message.chatId,
          message: message.text,
          timestamp: message.timestamp,
        }));
      });

      return () => {
        unsubscribe();
      };
    }
  }, [selectedChatId, dispatch]);

  return (
    <Container maxWidth={false} sx={{ height: '100vh', p: 0 }}>
      <Grid container sx={{ height: '100%' }}>
        {/* Левая колонка - Список чатов */}
        <Grid item xs={12} sm={4} md={3}>
          <Paper
            square
            elevation={0}
            sx={{
              height: '100%',
              borderRight: 1,
              borderColor: 'divider',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <Box
              sx={{
                p: 2,
                borderBottom: 1,
                borderColor: 'divider',
                backgroundColor: 'primary.main',
                color: 'primary.contrastText',
              }}
            >
              <h2 style={{ margin: 0 }}>Чаты</h2>
            </Box>
            <Box sx={{ flex: 1, overflow: 'hidden' }}>
              <ChatList />
            </Box>
          </Paper>
        </Grid>

        {/* Правая колонка - Сообщения */}
        <Grid item xs={12} sm={8} md={9}>
          <Paper
            square
            elevation={0}
            sx={{
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <Box
              sx={{
                p: 2,
                borderBottom: 1,
                borderColor: 'divider',
                backgroundColor: 'background.default',
              }}
            >
              <h2 style={{ margin: 0 }}>
                {selectedChat ? selectedChat.name : 'Выберите чат'}
              </h2>
            </Box>
            <Box sx={{ flex: 1, overflow: 'hidden', minHeight: 0 }}>
              <MessageList chatId={selectedChatId} />
            </Box>
            <MessageInput />
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

