import React, { useState, KeyboardEvent } from 'react';
import { Box, TextField, IconButton } from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { sendMessage, addOptimisticMessage } from '@/store/slices/messagesSlice';
import { updateChatLastMessage } from '@/store/slices/chatsSlice';
import { CURRENT_USER_ID } from '@/services/mockApi';

export const MessageInput: React.FC = () => {
  const dispatch = useAppDispatch();
  const selectedChatId = useAppSelector((state) => state.chats.selectedChatId);
  const [text, setText] = useState('');

  const handleSend = async () => {
    if (!text.trim() || !selectedChatId) return;

    const messageText = text.trim();
    setText('');

    // Создаем временное ID для оптимистичного сообщения
    const tempId = `temp-${Date.now()}`;

    // Оптимистичное обновление
    const optimisticMessage = {
      id: tempId,
      chatId: selectedChatId,
      text: messageText,
      authorId: CURRENT_USER_ID,
      authorName: 'Вы',
      timestamp: Date.now(),
      isOptimistic: true,
    };

    dispatch(addOptimisticMessage(optimisticMessage));
    dispatch(updateChatLastMessage({
      chatId: selectedChatId,
      message: messageText,
      timestamp: Date.now(),
    }));

    // Отправляем сообщение на сервер
    try {
      await dispatch(sendMessage({ chatId: selectedChatId, text: messageText })).unwrap();
    } catch (error) {
      console.error('Failed to send message:', error);
      // В реальном приложении здесь можно показать ошибку и откатить оптимистичное обновление
    }
  };

  const handleKeyPress = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (!selectedChatId) {
    return null;
  }

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        p: 2,
        borderTop: 1,
        borderColor: 'divider',
        backgroundColor: 'background.paper',
      }}
    >
      <TextField
        fullWidth
        multiline
        maxRows={4}
        placeholder="Введите сообщение..."
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyPress={handleKeyPress}
        sx={{ mr: 1 }}
      />
      <IconButton
        color="primary"
        onClick={handleSend}
        disabled={!text.trim()}
        sx={{ flexShrink: 0 }}
      >
        <SendIcon />
      </IconButton>
    </Box>
  );
};

