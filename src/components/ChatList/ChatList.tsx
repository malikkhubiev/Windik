import React from 'react';
import {
  List,
  ListItem,
  ListItemAvatar,
  Avatar,
  ListItemText,
  Typography,
  Box,
  CircularProgress,
  Alert,
} from '@mui/material';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { selectChat } from '@/store/slices/chatsSlice';
import type { Chat } from '@/types';

interface ChatListItemProps {
  chat: Chat;
  isSelected: boolean;
  onClick: () => void;
}

const ChatListItem: React.FC<ChatListItemProps> = ({ chat, isSelected, onClick }) => {
  const formatTime = (timestamp?: number) => {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days === 0) {
      return date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
    } else if (days === 1) {
      return 'Вчера';
    } else if (days < 7) {
      return date.toLocaleDateString('ru-RU', { weekday: 'short' });
    } else {
      return date.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' });
    }
  };

  return (
    <ListItem
      button
      selected={isSelected}
      onClick={onClick}
      sx={{
        '&.Mui-selected': {
          backgroundColor: 'primary.light',
          color: 'primary.contrastText',
          '&:hover': {
            backgroundColor: 'primary.light',
          },
        },
      }}
    >
      <ListItemAvatar>
        <Avatar src={chat.avatar} alt={chat.name} />
      </ListItemAvatar>
      <ListItemText
        primary={
          <Typography variant="subtitle1" component="div" noWrap>
            {chat.name}
          </Typography>
        }
        secondaryTypographyProps={{ component: 'div' }}
        secondary={
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 0.5 }}>
            <Typography
              variant="body2"
              component="span"
              color="text.secondary"
              sx={{
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                flex: 1,
                mr: 1,
              }}
            >
              {chat.lastMessage || 'Нет сообщений'}
            </Typography>
            {chat.lastMessageTime && (
              <Typography variant="caption" component="span" color="text.secondary" sx={{ flexShrink: 0 }}>
                {formatTime(chat.lastMessageTime)}
              </Typography>
            )}
          </Box>
        }
      />
    </ListItem>
  );
};

export const ChatList: React.FC = () => {
  const dispatch = useAppDispatch();
  const { chats, selectedChatId, loading, error } = useAppSelector((state) => state.chats);

  const handleChatSelect = (chatId: string) => {
    dispatch(selectChat(chatId));
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 2 }}>
        <Alert severity="error">{error}</Alert>
      </Box>
    );
  }

  return (
    <List sx={{ height: '100%', overflow: 'auto', p: 0 }}>
      {chats.map((chat) => (
        <ChatListItem
          key={chat.id}
          chat={chat}
          isSelected={chat.id === selectedChatId}
          onClick={() => handleChatSelect(chat.id)}
        />
      ))}
    </List>
  );
};

