import React, { useEffect, useRef, useMemo, useState, useCallback } from 'react';
import { VariableSizeList as List } from 'react-window';
import { Box, Typography, Paper, CircularProgress, Alert } from '@mui/material';
import { useAppSelector } from '@/store/hooks';
import { CURRENT_USER_ID } from '@/services/mockApi';
import type { Message } from '@/types';

interface MessageItemProps {
  message: Message;
  style: React.CSSProperties;
  index: number;
  setRowHeight: (index: number, height: number) => void;
}

const MessageItem: React.FC<MessageItemProps> = ({ message, style, index, setRowHeight }) => {
  const isCurrentUser = message.authorId === CURRENT_USER_ID;
  const rowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const updateHeight = () => {
      if (rowRef.current) {
        const height = rowRef.current.getBoundingClientRect().height;
        setRowHeight(index, height);
      }
    };

    // Вызываем немедленно и после следующего кадра
    updateHeight();
    const timer = setTimeout(updateHeight, 0);
    
    // Пересчитываем высоту при изменении размера окна
    const handleResize = () => {
      updateHeight();
    };
    
    window.addEventListener('resize', handleResize);
    
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', handleResize);
    };
  }, [index, setRowHeight, message.text, message.isOptimistic]);

  return (
    // Важно: этот div получает style от react-window
    <div style={style}>
      <Box
        ref={rowRef}
        sx={{
          display: 'flex',
          justifyContent: isCurrentUser ? 'flex-end' : 'flex-start',
          px: 2,
          py: 0.5,
        }}
      >
        <Paper
          elevation={1}
          sx={{
            maxWidth: '70%',
            p: 1.5,
            backgroundColor: isCurrentUser ? 'primary.main' : 'grey.200',
            color: isCurrentUser ? 'primary.contrastText' : 'text.primary',
            borderRadius: 2,
            minHeight: 'fit-content',
            display: 'flex',
            flexDirection: 'column',
            wordBreak: 'break-word', // Добавлено для переноса текста
          }}
        >
        {!isCurrentUser && (
          <Typography variant="caption" sx={{ display: 'block', mb: 0.5, opacity: 0.8 }}>
            {message.authorName}
          </Typography>
        )}
        <Typography variant="body1">{message.text}</Typography>
        <Typography
          variant="caption"
          sx={{
            display: 'block',
            mt: 0.5,
            opacity: 0.7,
            textAlign: 'right',
          }}
        >
          {new Date(message.timestamp).toLocaleTimeString('ru-RU', {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </Typography>
        {message.isOptimistic && (
          <Typography variant="caption" sx={{ display: 'block', mt: 0.5, opacity: 0.5 }}>
            Отправляется...
          </Typography>
        )}
      </Paper>
    </Box>
    </div>
  );
};

interface MessageListProps {
  chatId: string | null;
}

export const MessageList: React.FC<MessageListProps> = ({ chatId }) => {
  const listRef = useRef<List>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [listHeight, setListHeight] = useState(600);
  const { messagesByChat, loading, error } = useAppSelector((state) => state.messages);

  const rowHeights = useRef<{ [key: number]: number }>({});

  const messages = useMemo(() => {
    if (!chatId) return [];
    return messagesByChat[chatId] || [];
  }, [chatId, messagesByChat]);

  // Функция для расчета высоты элемента
  const getItemSize = useCallback((index: number) => {
    // Возвращаем сохраненную высоту или дефолтную
    return rowHeights.current[index] || 100;
  }, []);

  // Функция для установки высоты элемента
  const setRowHeight = useCallback((index: number, height: number) => {
    if (rowHeights.current[index] !== height) {
      rowHeights.current[index] = height;
      if (listRef.current) {
        listRef.current.resetAfterIndex(index);
      }
    }
  }, []);

  // Обновляем высоту списка при изменении размера окна
  useEffect(() => {
    const updateHeight = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setListHeight(rect.height);
      }
    };

    const handleResize = () => {
      updateHeight();
      // При изменении размера окна сбрасываем кэш высот и пересчитываем все элементы
      rowHeights.current = {};
      if (listRef.current) {
        listRef.current.resetAfterIndex(0, true);
      }
    };

    updateHeight();
    window.addEventListener('resize', handleResize);
    
    // Используем ResizeObserver для отслеживания изменений размера контейнера
    let resizeObserver: ResizeObserver | null = null;
    if (containerRef.current && window.ResizeObserver) {
      resizeObserver = new ResizeObserver(() => {
        handleResize();
      });
      resizeObserver.observe(containerRef.current);
    }
    
    return () => {
      window.removeEventListener('resize', handleResize);
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
    };
  }, []);

  // Сбрасываем кэш высот при смене чата
  useEffect(() => {
    rowHeights.current = {};
    if (listRef.current) {
      listRef.current.resetAfterIndex(0);
    }
  }, [chatId]);

  // Прокрутка вниз при загрузке новых сообщений или смене чата
  useEffect(() => {
    if (listRef.current && messages.length > 0) {
      // Ждем, пока высоты элементов будут измерены
      const timer = setTimeout(() => {
        if (listRef.current) {
          listRef.current.scrollToItem(messages.length - 1, 'end');
        }
      }, 100);
      
      return () => clearTimeout(timer);
    }
  }, [messages.length, chatId]);

  if (!chatId) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '100%',
          color: 'text.secondary',
        }}
      >
        <Typography variant="h6">Выберите чат для просмотра сообщений</Typography>
      </Box>
    );
  }

  if (loading[chatId]) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error[chatId]) {
    return (
      <Box sx={{ p: 2 }}>
        <Alert severity="error">{error[chatId]}</Alert>
      </Box>
    );
  }

  if (messages.length === 0) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '100%',
          color: 'text.secondary',
        }}
      >
        <Typography variant="body1">Нет сообщений</Typography>
      </Box>
    );
  }

  return (
    <Box ref={containerRef} sx={{ height: '100%', width: '100%' }}>
      <List
        ref={listRef}
        height={listHeight}
        itemCount={messages.length}
        itemSize={getItemSize}
        width="100%"
        estimatedItemSize={100}
        key={chatId}
      >
        {({ index, style }) => (
          <MessageItem
            message={messages[index]}
            style={style}
            index={index}
            setRowHeight={setRowHeight}
          />
        )}
      </List>
    </Box>
  );
};

