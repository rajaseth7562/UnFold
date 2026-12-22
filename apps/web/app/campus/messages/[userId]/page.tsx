'use client';

import { useEffect, useState, useRef, ChangeEvent } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { CampuslyAvatar } from '../../../components/campusly-avatar';
import { PhotoPreview } from '../../../components/photo-preview';
import { ChatImageEditor } from '../../../components/chat-image-editor';
import { useSocket } from '../../../components/socket-provider';
import {
  startConversation,
  getConversationMessages,
  sendMessage,
  uploadMedia,
  uploadBackground,
  updateConversationSettings,
  clearChat,
  deleteConversation,
  blockUser,
} from '../../../../lib/api/messages';
import EmojiPicker, { Theme, EmojiStyle } from 'emoji-picker-react';
import { Grid } from '@giphy/react-components';
import { GiphyFetch } from '@giphy/js-fetch-api';
import { STICKER_CATEGORIES } from '../../../../lib/stickers';

interface Profile {
  displayName?: string | null;
  profilePhotoId?: string | null;
  avatarConfig?: Record<string, unknown> | null;
}

interface Message {
  id: string;
  content: string;
  type: string;
  metadata: any;
  senderId: string;
  createdAt: string;
}

const THEMES = [
  { id: 'default', name: 'Default', bg: 'var(--paper)' },
  { id: 'pink', name: 'Soft Pink', bg: 'linear-gradient(to bottom right, #fff, #ffe6eb)' },
  { id: 'dark', name: 'Dark Mode', bg: '#1f2023', textWhite: true },
];

const gf = new GiphyFetch(
  process.env.NEXT_PUBLIC_GIPHY_API_KEY || 'sXpGFDGZs0Dv1mmNFvYaGUvYwKX0PWIh',
);

export default function ChatPage() {
  const params = useParams();
  const router = useRouter();
  const targetUserId = params.userId as string;

  const [conversation, setConversation] = useState<any>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [inputValue, setInputValue] = useState('');
  const [sending, setSending] = useState(false);

  const [targetProfile, setTargetProfile] = useState<Profile | null>(null);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (err: any, defaultMsg: string) => {
    let msg = defaultMsg;
    if (err) {
      if (typeof err === 'string') msg = err;
      else if (err.message) {
        try {
          const parsed = JSON.parse(err.message);
          if (parsed.message) msg = typeof parsed.message === 'string' ? parsed.message : parsed.message[0] || defaultMsg;
        } catch {
          msg = err.message;
        }
      }
    }
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const [showMenu, setShowMenu] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const [showStickers, setShowStickers] = useState(false);
  const [activeStickerCategory, setActiveStickerCategory] = useState(STICKER_CATEGORIES[0].id);

  const [showEmojis, setShowEmojis] = useState(false);
  const [showGifs, setShowGifs] = useState(false);
  const [gifSearch, setGifSearch] = useState('');

  // Image Editors
  const [pendingImage, setPendingImage] = useState<File | null>(null);
  const [pendingBackground, setPendingBackground] = useState<File | null>(null);

  // Derived state from conversation
  const isA = currentUserId === conversation?.participantAId;
  const muted = isA ? conversation?.participantAMuted : conversation?.participantBMuted;
  const themeId =
    (isA ? conversation?.participantATheme : conversation?.participantBTheme) || 'default';

  let currentTheme = THEMES.find((t) => t.id === themeId) || THEMES[0];
  let customBg = null;
  if (themeId.startsWith('custom:')) {
    customBg = themeId.replace('custom:', '');
    currentTheme = THEMES[0]; // fallback styles
  }

  const isBlockedByMe = isA ? conversation?.participantABlocked : conversation?.participantBBlocked;
  const isBlockedByThem = isA
    ? conversation?.participantBBlocked
    : conversation?.participantABlocked;

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const bgInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const [isScrolledUp, setIsScrolledUp] = useState(false);

  const handleScroll = () => {
    if (chatContainerRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = chatContainerRef.current;
      setIsScrolledUp(scrollHeight - scrollTop - clientHeight > 100);
    }
  };

  const scrollToBottom = (force = false) => {
    if (!isScrolledUp || force) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  useEffect(() => {
    scrollToBottom(true);
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    let active = true;
    const initChat = async () => {
      try {
        const meRes = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL ?? '/api/v1'}/auth/me`, {
          credentials: 'include',
        });
        let meId = null;
        if (meRes.ok) {
          const meData = await meRes.json();
          meId = meData.data?.user?.id;
          if (active) setCurrentUserId(meId);
        }

        const profRes = await fetch(
          `${process.env.NEXT_PUBLIC_API_BASE_URL ?? '/api/v1'}/profiles/${targetUserId}`,
          { credentials: 'include' },
        );
        if (profRes.ok) {
          const profData = await profRes.json();
          if (active) setTargetProfile(profData.data);
        }

        const convRes = await startConversation(targetUserId);
        const conv = convRes.data;
        if (active) setConversation(conv);

        const msgRes = await getConversationMessages(conv.id);
        if (active) setMessages(msgRes.data);
      } catch (err: unknown) {
        if (active) setError(err instanceof Error ? err.message : 'Failed to load conversation');
      } finally {
        if (active) setLoading(false);
      }
    };
    initChat();
    return () => {
      active = false;
    };
  }, [targetUserId]);

  const { socket } = useSocket();

  useEffect(() => {
    if (!socket || !conversation) return;

    const handleNewMessage = (msg: any) => {
      if (msg.conversationId === conversation.id) {
        setMessages((prev) => {
          // Deduplicate
          if (prev.find((m) => m.id === msg.id)) return prev;
          return [...prev, msg];
        });
      }
    };

    socket.on('newMessage', handleNewMessage);

    // On reconnect, refetch messages to grab any missed ones
    const handleReconnect = async () => {
      try {
        const msgRes = await getConversationMessages(conversation.id);
        setMessages(msgRes.data);
      } catch (err) {
        console.error('Failed to sync missed messages', err);
      }
    };

    socket.on('connect', handleReconnect);

    return () => {
      socket.off('newMessage', handleNewMessage);
      socket.off('connect', handleReconnect);
    };
  }, [socket, conversation]);

  const handleSendText = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputValue.trim() || !conversation || sending) return;

    const content = inputValue.trim();
    setInputValue('');
    setShowEmojis(false);
    setShowStickers(false);
    setShowGifs(false);
    setSending(true);
    setIsScrolledUp(false);

    try {
      const res = await sendMessage(conversation.id, content, 'TEXT');
      setMessages((prev) => [...prev, res.data]);
    } catch (err: unknown) {
      showToast(err, 'Failed to send message');
      setInputValue(content);
    } finally {
      setSending(false);
    }
  };

  const handleSendSticker = async (url: string) => {
    if (!conversation || sending) return;
    setSending(true);
    setIsScrolledUp(false);
    setShowStickers(false);
    try {
      const res = await sendMessage(conversation.id, 'Sticker', 'STICKER', { url });
      setMessages((prev) => [...prev, res.data]);
    } catch (err: unknown) {
      showToast(err, 'Failed to send sticker');
    } finally {
      setSending(false);
    }
  };

  const handleSendImage = async (blob: Blob) => {
    if (!conversation || sending) return;
    setSending(true);
    setIsScrolledUp(false);
    try {
      const file = new File([blob], 'image.jpg', { type: 'image/jpeg' });
      const res = await uploadMedia(conversation.id, file);
      setMessages((prev) => [...prev, res.data]);
      setPendingImage(null);
    } catch (err: unknown) {
      showToast(err, 'Failed to upload image');
    } finally {
      setSending(false);
    }
  };

  const handleSendGif = async (gif: any) => {
    if (!conversation || sending) return;
    setSending(true);
    setIsScrolledUp(false);
    setShowGifs(false);
    try {
      const url = gif.images.original.url;
      const res = await sendMessage(conversation.id, 'GIF', 'GIF', { url });
      setMessages((prev) => [...prev, res.data]);
    } catch (err: unknown) {
      showToast(err, 'Failed to send GIF');
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendText();
    }
  };

  // Actions
  const handleClear = async () => {
    if (!conversation) return;
    if (confirm('Clear chat history for you?')) {
      try {
        await clearChat(conversation.id);
        setMessages([]);
        setShowMenu(false);
      } catch (err: any) {
        showToast(err, 'Failed to clear chat');
      }
    }
  };

  const handleDelete = async () => {
    if (!conversation) return;
    if (confirm('Are you sure you want to delete this conversation? This cannot be undone.')) {
      try {
        await deleteConversation(conversation.id);
        router.refresh();
        router.push('/campus/messages');
      } catch (err: any) {
        showToast(err, 'Failed to delete conversation');
      }
    }
  };

  const handleBlock = async () => {
    if (!conversation) return;
    const newStatus = !isBlockedByMe;
    if (!newStatus || confirm('Block this user? They will not be able to message you.')) {
      try {
        await blockUser(conversation.id, newStatus);
        setConversation((prev: any) => ({
          ...prev,
          ...(isA ? { participantABlocked: newStatus } : { participantBBlocked: newStatus })
        }));
        setShowMenu(false);
      } catch (err: any) {
        showToast(err, 'Failed to block user');
      }
    }
  };

  const handleToggleMute = async () => {
    if (!conversation) return;
    try {
      const newStatus = !muted;
      await updateConversationSettings(conversation.id, { muted: newStatus });
      setConversation((prev: any) => ({
        ...prev,
        ...(isA ? { participantAMuted: newStatus } : { participantBMuted: newStatus })
      }));
    } catch (err: any) {
      showToast(err, 'Failed to mute conversation');
    }
  };

  const handleThemeChange = async (newThemeId: string) => {
    if (!conversation) return;
    await updateConversationSettings(conversation.id, { theme: newThemeId });
    setConversation((prev: any) => ({
      ...prev,
      ...(isA ? { participantATheme: newThemeId } : { participantBTheme: newThemeId }),
    }));
  };

  const handleUploadBackground = async (blob: Blob) => {
    try {
      const file = new File([blob], 'bg.jpg', { type: 'image/jpeg' });
      const res = await uploadBackground(conversation.id, file);
      // It returns the updated conversation setting
      setConversation((prev: any) => ({
        ...prev,
        ...(isA
          ? {
              participantATheme: res.data.success
                ? `custom:/uploads/messages/${file.name}`
                : prev.participantATheme,
            }
          : {
              participantBTheme: res.data.success
                ? `custom:/uploads/messages/${file.name}`
                : prev.participantBTheme,
            }),
      }));
      // To get the actual URL from the server response, we should reload the conversation or we can trust the return from updateSettings if it returned it.
      // For now, let's just trigger a reload of the conversation
      const convRes = await startConversation(targetUserId);
      setConversation(convRes.data);
      setPendingBackground(null);
    } catch (err: unknown) {
      showToast(err, 'Failed to upload background');
    }
  };

  const insertEmoji = (emojiData: any) => {
    const cursor = textareaRef.current?.selectionStart || inputValue.length;
    const text = inputValue.slice(0, cursor) + emojiData.emoji + inputValue.slice(cursor);
    setInputValue(text);
    setTimeout(() => {
      textareaRef.current?.focus();
      textareaRef.current?.setSelectionRange(
        cursor + emojiData.emoji.length,
        cursor + emojiData.emoji.length,
      );
    }, 0);
  };

  const fetchGifs = (offset: number) => {
    if (gifSearch) {
      return gf.search(gifSearch, { offset, limit: 10 });
    }
    return gf.trending({ offset, limit: 10 });
  };

  if (loading)
    return (
      <div className="home-dashboard">
        <p>Loading chat...</p>
      </div>
    );

  const initial = targetProfile?.displayName?.slice(0, 1).toUpperCase() ?? 'U';
  const isDisconnected = error && error.includes('connected');

  const backgroundStyle = customBg
    ? { backgroundImage: `url(${customBg})`, backgroundSize: 'cover', backgroundPosition: 'center' }
    : { background: currentTheme.bg };

  // High contrast overlay for custom backgrounds
  const overlayStyle = customBg
    ? { backgroundColor: 'rgba(255, 255, 255, 0.75)', backdropFilter: 'blur(4px)' }
    : {};

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        ...backgroundStyle,
        color: currentTheme.textWhite && !customBg ? '#fff' : 'inherit',
        transition: 'background 0.3s ease',
      }}
    >
      {toastMessage && (
        <div style={{
          position: 'absolute',
          bottom: '100px',
          left: '50%',
          transform: 'translateX(-50%)',
          background: 'var(--ink)',
          color: 'white',
          padding: '12px 24px',
          borderRadius: '24px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          fontSize: '14px',
          fontWeight: 500,
          whiteSpace: 'nowrap',
          maxWidth: '90%',
          overflow: 'hidden',
          textOverflow: 'ellipsis'
        }}>
          {toastMessage}
          <button onClick={() => setToastMessage(null)} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.7)', cursor: 'pointer', padding: 0 }}>✕</button>
        </div>
      )}

      {pendingImage && (
        <ChatImageEditor
          imageFile={pendingImage}
          onSend={handleSendImage}
          onCancel={() => {
            setPendingImage(null);
            if (fileInputRef.current) fileInputRef.current.value = '';
          }}
        />
      )}

      {pendingBackground && (
        <ChatImageEditor
          imageFile={pendingBackground}
          onSend={handleUploadBackground}
          onCancel={() => {
            setPendingBackground(null);
            if (bgInputRef.current) bgInputRef.current.value = '';
          }}
        />
      )}

      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '16px 24px',
          background: currentTheme.textWhite && !customBg ? '#111' : 'rgba(255,255,255,0.95)',
          borderBottom: `1px solid ${currentTheme.textWhite && !customBg ? '#333' : '#eaeaea'}`,
          zIndex: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <button
            onClick={() => router.push('/campus/messages')}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--pink)',
              cursor: 'pointer',
              fontWeight: 600,
            }}
          >
            ← Back
          </button>
          <div
            style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}
            onClick={() => router.push(`/campus/profile/${targetUserId}`)}
          >
            {targetProfile?.avatarConfig ? (
              <CampuslyAvatar config={targetProfile.avatarConfig} size={40} />
            ) : targetProfile?.profilePhotoId &&
              !targetProfile.profilePhotoId.startsWith('AVATAR_') ? (
              <PhotoPreview
                src={targetProfile.profilePhotoId}
                alt="Profile"
                className="profile-avatar-img large"
                style={{ width: '40px', height: '40px' }}
              />
            ) : (
              <span
                className="profile-avatar large"
                style={{
                  width: '40px',
                  height: '40px',
                  fontSize: '18px',
                  background: '#e0e0e0',
                  color: '#000',
                }}
              >
                {initial}
              </span>
            )}
            <div>
              <h2
                style={{
                  margin: 0,
                  fontSize: '18px',
                  color: currentTheme.textWhite && !customBg ? '#fff' : '#000',
                }}
              >
                {targetProfile?.displayName || 'Unknown'} {muted && '🔕'}
              </h2>
            </div>
          </div>
        </div>

        <div style={{ position: 'relative' }}>
          <button
            onClick={() => setShowMenu(!showMenu)}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '20px',
              cursor: 'pointer',
              color: currentTheme.textWhite && !customBg ? '#fff' : 'var(--ink)',
            }}
          >
            ⋯
          </button>
          {showMenu && (
            <div
              style={{
                position: 'absolute',
                right: 0,
                top: '30px',
                background: '#fff',
                border: '1px solid #ddd',
                borderRadius: '8px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                width: '200px',
                zIndex: 100,
                overflow: 'hidden',
              }}
            >
              <button
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  background: 'none',
                  border: 'none',
                  textAlign: 'left',
                  cursor: 'pointer',
                  borderBottom: '1px solid #eee',
                  color: '#000',
                }}
                onClick={() => {
                  setShowMenu(false);
                  setShowSettings(true);
                }}
              >
                Settings (Theme/Mute)
              </button>
              <button
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  background: 'none',
                  border: 'none',
                  textAlign: 'left',
                  cursor: 'pointer',
                  borderBottom: '1px solid #eee',
                  color: '#000',
                }}
                onClick={handleClear}
              >
                Clear chat
              </button>
              <button
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  background: 'none',
                  border: 'none',
                  textAlign: 'left',
                  cursor: 'pointer',
                  borderBottom: '1px solid #eee',
                  color: 'red',
                }}
                onClick={handleDelete}
              >
                Delete conversation
              </button>
              <button
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  background: 'none',
                  border: 'none',
                  textAlign: 'left',
                  cursor: 'pointer',
                  color: 'red',
                }}
                onClick={handleBlock}
              >
                {isBlockedByMe ? 'Unblock user' : 'Block user'}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Settings Modal */}
      {showSettings && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(0,0,0,0.5)',
            zIndex: 200,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              background: '#fff',
              borderRadius: '16px',
              padding: '24px',
              width: '320px',
              color: '#000',
              maxHeight: '90vh',
              overflowY: 'auto',
            }}
          >
            <h3 style={{ margin: '0 0 16px' }}>Chat Settings</h3>
            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                cursor: 'pointer',
                marginBottom: '24px',
              }}
            >
              <input type="checkbox" checked={muted} onChange={handleToggleMute} /> Mute
              Notifications
            </label>
            <h4 style={{ margin: '0 0 8px' }}>Theme & Background</h4>
            <div
              style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '24px' }}
            >
              {THEMES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => handleThemeChange(t.id)}
                  style={{
                    padding: '8px',
                    borderRadius: '8px',
                    background: themeId === t.id ? 'var(--pink)' : '#f0e7eb',
                    color: themeId === t.id ? '#fff' : '#000',
                    border: 'none',
                    cursor: 'pointer',
                  }}
                >
                  {t.name}
                </button>
              ))}
              <div style={{ marginTop: '8px' }}>
                <input
                  type="file"
                  accept="image/*"
                  ref={bgInputRef}
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) setPendingBackground(file);
                    setShowSettings(false);
                  }}
                />
                <button
                  onClick={() => bgInputRef.current?.click()}
                  style={{
                    width: '100%',
                    padding: '8px',
                    borderRadius: '8px',
                    background: themeId.startsWith('custom:') ? 'var(--pink)' : '#f0e7eb',
                    color: themeId.startsWith('custom:') ? '#fff' : '#000',
                    border: 'none',
                    cursor: 'pointer',
                  }}
                >
                  Upload Custom Image
                </button>
              </div>
            </div>
            <button
              onClick={() => setShowSettings(false)}
              style={{
                width: '100%',
                padding: '12px',
                background: '#e0e0e0',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: 'bold',
              }}
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Messages Area */}
      <div
        ref={chatContainerRef}
        onScroll={handleScroll}
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          position: 'relative',
        }}
      >
        <div style={{ position: 'absolute', inset: 0, zIndex: 0, ...overlayStyle }}></div>
        <div
          style={{
            position: 'relative',
            zIndex: 1,
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            minHeight: '100%',
          }}
        >
          <div style={{ flex: 1 }}></div>
          {error && !isDisconnected ? (
            <div
              style={{
                textAlign: 'center',
                color: 'red',
                padding: '16px',
                background: '#fff',
                borderRadius: '8px',
                fontWeight: 'bold',
              }}
            >
              {error}
            </div>
          ) : messages.length === 0 ? (
            <div
              style={{
                textAlign: 'center',
                color: currentTheme.textWhite && !customBg ? '#aaa' : 'var(--ink)',
                margin: 'auto',
                background: customBg ? 'rgba(255,255,255,0.8)' : 'transparent',
                padding: '12px 24px',
                borderRadius: '24px',
                fontWeight: 500,
              }}
            >
              No messages yet. Send a message to start the conversation!
            </div>
          ) : (
            messages.map((msg) => {
              const isMe = msg.senderId === currentUserId;
              const bubbleBg = isMe ? 'var(--pink)' : '#f0e7eb';
              const bubbleColor = isMe ? 'white' : 'var(--ink)';

              return (
                <div
                  key={msg.id}
                  style={{ display: 'flex', justifyContent: isMe ? 'flex-end' : 'flex-start' }}
                >
                  <div
                    style={{
                      maxWidth: '75%',
                      padding: msg.type === 'TEXT' ? '12px 16px' : '0',
                      borderRadius: '16px',
                      background: msg.type === 'TEXT' ? bubbleBg : 'transparent',
                      color: bubbleColor,
                      borderBottomRightRadius: isMe ? '4px' : '16px',
                      borderBottomLeftRadius: isMe ? '16px' : '4px',
                      boxShadow: msg.type === 'TEXT' ? '0 2px 4px rgba(0,0,0,0.1)' : 'none',
                      overflow: 'hidden',
                    }}
                  >
                    {msg.type === 'TEXT' && (
                      <p
                        style={{
                          margin: 0,
                          whiteSpace: 'pre-wrap',
                          wordBreak: 'break-word',
                          fontSize: '15px',
                        }}
                      >
                        {msg.content}
                      </p>
                    )}
                    {msg.type === 'IMAGE' && (
                      <img
                        src={msg.metadata?.url}
                        alt="Image"
                        style={{
                          maxWidth: '100%',
                          borderRadius: '16px',
                          maxHeight: '350px',
                          objectFit: 'cover',
                        }}
                      />
                    )}
                    {msg.type === 'GIF' && (
                      <img
                        src={msg.metadata?.url}
                        alt="GIF"
                        style={{ maxWidth: '100%', borderRadius: '16px', background: '#eee' }}
                      />
                    )}
                    {msg.type === 'STICKER' && (
                      <img
                        src={msg.metadata?.url}
                        alt="Sticker"
                        style={{
                          width: '130px',
                          height: '130px',
                          filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.1))',
                        }}
                      />
                    )}

                    <span
                      style={{
                        fontSize: '10px',
                        opacity: 0.8,
                        marginTop: '4px',
                        display: 'block',
                        textAlign: isMe ? 'right' : 'left',
                        color:
                          msg.type === 'TEXT'
                            ? 'inherit'
                            : customBg
                              ? '#000'
                              : currentTheme.textWhite && !customBg
                                ? '#fff'
                                : '#000',
                        textShadow:
                          msg.type !== 'TEXT' && customBg
                            ? '0 1px 2px rgba(255,255,255,0.8)'
                            : 'none',
                      }}
                    >
                      {(() => {
                        const date = new Date(msg.createdAt);
                        const now = new Date();
                        const dateDay = new Date(
                          date.getFullYear(),
                          date.getMonth(),
                          date.getDate(),
                        );
                        const nowDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
                        const diffTime = Math.abs(nowDay.getTime() - dateDay.getTime());
                        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

                        let timeStr = date.toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        });
                        if (diffDays === 0) return timeStr;
                        if (diffDays === 1) return `Yesterday, ${timeStr}`;
                        if (diffDays < 7)
                          return `${date.toLocaleDateString([], { weekday: 'short' })}, ${timeStr}`;
                        return `${date.toLocaleDateString([], { year: '2-digit', month: '2-digit', day: '2-digit' })}, ${timeStr}`;
                      })()}
                    </span>
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Composer */}
      <div
        style={{
          padding: '16px 24px',
          background: currentTheme.textWhite && !customBg ? '#111' : 'rgba(255,255,255,0.95)',
          borderTop: `1px solid ${currentTheme.textWhite && !customBg ? '#333' : '#eaeaea'}`,
          zIndex: 10,
        }}
      >
        {isDisconnected ? (
          <div style={{ textAlign: 'center', color: 'var(--muted)', padding: '12px', background: '#f5f5f5', borderRadius: '8px' }}>
            You can no longer message this person since you're not connected.
          </div>
        ) : isBlockedByMe || isBlockedByThem ? (
          <div style={{ textAlign: 'center', color: 'red', padding: '12px', background: '#fdf2f4', borderRadius: '8px' }}>
            Messaging is unavailable because of a block.
          </div>
        ) : !conversation?.isConnected ? (
          <div style={{ textAlign: 'center', color: 'var(--muted)', padding: '12px', background: '#f5f5f5', borderRadius: '8px' }}>
            You can no longer message this person since you're not connected.
          </div>
        ) : (
          <div style={{ position: 'relative' }}>
            {showStickers && (
              <div
                style={{
                  position: 'absolute',
                  bottom: '100%',
                  left: '0',
                  background: '#fff',
                  border: '1px solid #ddd',
                  borderRadius: '12px',
                  padding: '16px',
                  width: '320px',
                  marginBottom: '12px',
                  boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
                  zIndex: 50,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    gap: '8px',
                    overflowX: 'auto',
                    marginBottom: '16px',
                    paddingBottom: '8px',
                    borderBottom: '1px solid #eee',
                  }}
                >
                  {STICKER_CATEGORIES.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => setActiveStickerCategory(c.id)}
                      style={{
                        padding: '6px 12px',
                        borderRadius: '20px',
                        background: activeStickerCategory === c.id ? 'var(--pink)' : '#f0e7eb',
                        color: activeStickerCategory === c.id ? '#fff' : '#333',
                        border: 'none',
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                        fontSize: '13px',
                        fontWeight: 600,
                      }}
                    >
                      {c.name}
                    </button>
                  ))}
                </div>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(4, 1fr)',
                    gap: '12px',
                    maxHeight: '200px',
                    overflowY: 'auto',
                  }}
                >
                  {STICKER_CATEGORIES.find((c) => c.id === activeStickerCategory)?.stickers.map(
                    (s, i) => (
                      <img
                        key={i}
                        src={s}
                        onClick={() => handleSendSticker(s)}
                        style={{
                          width: '100%',
                          aspectRatio: '1',
                          cursor: 'pointer',
                          transition: 'transform 0.1s',
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.1)')}
                        onMouseLeave={(e) => (e.currentTarget.style.transform = 'none')}
                      />
                    ),
                  )}
                </div>
              </div>
            )}

            {showEmojis && (
              <div
                style={{
                  position: 'absolute',
                  bottom: '100%',
                  left: '0',
                  marginBottom: '12px',
                  boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
                  zIndex: 50,
                  borderRadius: '12px',
                  overflow: 'hidden',
                }}
              >
                <EmojiPicker
                  onEmojiClick={insertEmoji}
                  theme={Theme.LIGHT}
                  emojiStyle={EmojiStyle.NATIVE}
                  width={320}
                  height={400}
                />
              </div>
            )}

            {showGifs && (
              <div
                style={{
                  position: 'absolute',
                  bottom: '100%',
                  left: '0',
                  background: '#fff',
                  border: '1px solid #ddd',
                  borderRadius: '12px',
                  padding: '16px',
                  width: '320px',
                  marginBottom: '12px',
                  boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
                  zIndex: 50,
                }}
              >
                <input
                  type="text"
                  placeholder="Search GIFs..."
                  value={gifSearch}
                  onChange={(e) => setGifSearch(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    border: '1px solid #ccc',
                    marginBottom: '12px',
                    fontSize: '14px',
                    outline: 'none',
                  }}
                />
                <div style={{ height: '300px', overflowY: 'auto' }}>
                  <Grid
                    width={280}
                    columns={2}
                    gutter={6}
                    fetchGifs={fetchGifs}
                    key={gifSearch} // Forces re-render on search
                    onGifClick={(gif, e) => {
                      e.preventDefault();
                      handleSendGif(gif);
                    }}
                  />
                </div>
              </div>
            )}

            <form
              onSubmit={handleSendText}
              style={{
                display: 'flex',
                gap: '12px',
                alignItems: 'flex-end',
                background: currentTheme.textWhite && !customBg ? '#222' : '#f0e7eb',
                borderRadius: '24px',
                padding: '8px 16px',
              }}
            >
              {/* Media Buttons */}
              <div style={{ display: 'flex', gap: '12px', paddingBottom: '10px' }}>
                <button
                  type="button"
                  onClick={() => {
                    setShowEmojis(!showEmojis);
                    setShowGifs(false);
                    setShowStickers(false);
                  }}
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '20px',
                    padding: 0,
                  }}
                >
                  😀
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '20px',
                    padding: 0,
                  }}
                >
                  📎
                </button>
                <input
                  type="file"
                  accept="image/*"
                  ref={fileInputRef}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) setPendingImage(file);
                  }}
                  style={{ display: 'none' }}
                />
                <button
                  type="button"
                  onClick={() => {
                    setShowGifs(!showGifs);
                    setShowEmojis(false);
                    setShowStickers(false);
                  }}
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: 'bold',
                    padding: 0,
                    color: currentTheme.textWhite && !customBg ? '#fff' : '#000',
                  }}
                >
                  GIF
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowStickers(!showStickers);
                    setShowEmojis(false);
                    setShowGifs(false);
                  }}
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '20px',
                    padding: 0,
                  }}
                >
                  🌟
                </button>
              </div>

              {/* Text Area */}
              <textarea
                ref={textareaRef}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type a message..."
                disabled={sending || !conversation}
                style={{
                  flex: 1,
                  padding: '10px 0',
                  border: 'none',
                  resize: 'none',
                  background: 'transparent',
                  height: '40px',
                  minHeight: '40px',
                  maxHeight: '120px',
                  fontFamily: 'inherit',
                  outline: 'none',
                  color: currentTheme.textWhite && !customBg ? '#fff' : '#000',
                  fontSize: '15px',
                }}
              />

              {/* Send Button */}
              <button
                type="submit"
                disabled={sending || !inputValue.trim() || !conversation}
                style={{
                  background: inputValue.trim()
                    ? 'var(--pink)'
                    : currentTheme.textWhite && !customBg
                      ? '#444'
                      : '#ccc',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '50%',
                  width: '40px',
                  height: '40px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: inputValue.trim() ? 'pointer' : 'default',
                  marginBottom: '2px',
                  transition: 'background 0.2s',
                }}
              >
                ➤
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
