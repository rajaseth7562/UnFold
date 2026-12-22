'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CampuslyAvatar } from '../../components/campusly-avatar';
import { PhotoPreview } from '../../components/photo-preview';
import { getConversations } from '../../../lib/api/messages';
import { useSocket } from '../../components/socket-provider';

interface OtherUser {
  id: string;
  displayName?: string | null;
  profilePhotoId?: string | null;
  avatarConfig?: Record<string, unknown> | null;
}

interface Message {
  id: string;
  content: string;
  senderId: string;
  createdAt: string;
  type: string;
  metadata: any;
}

interface Conversation {
  id: string;
  otherUser: OtherUser;
  lastMessage: Message | null;
  unreadCount: number;
  updatedAt: string;
  muted: boolean;
}

export default function MessagesPage() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { socket } = useSocket();

  useEffect(() => {
    let active = true;
    const fetchConversations = async () => {
      try {
        const res = await getConversations();
        if (active) setConversations(res.data);
      } catch (err: unknown) {
        if (active) setError(err instanceof Error ? err.message : 'Failed to load conversations');
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchConversations();

    if (socket) {
      socket.on('connect', fetchConversations);

      const handleNewMessage = (msg: Message) => {
        setConversations((prev) => {
          const convIndex = prev.findIndex(
            (c) => c.id === msg.metadata?.conversationId || c.id === (msg as any).conversationId,
          );
          if (convIndex === -1) {
            // New conversation started, fetch full list to ensure we have user info
            fetchConversations();
            return prev;
          }
          const updated = [...prev];
          const conv = updated[convIndex];

          if (conv.lastMessage?.id === msg.id) return prev; // Deduplicate

          updated[convIndex] = {
            ...conv,
            lastMessage: msg,
            unreadCount: conv.unreadCount + 1,
            updatedAt: new Date().toISOString(),
          };

          return updated.sort(
            (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
          );
        });
      };

      socket.on('newMessage', handleNewMessage);
    }

    return () => {
      active = false;
      if (socket) {
        socket.off('connect', fetchConversations);
        socket.off('newMessage'); // Remove specific handler if possible, or all
      }
    };
  }, [socket]);

  if (loading)
    return (
      <div className="home-dashboard">
        <p>Loading messages...</p>
      </div>
    );
  if (error)
    return (
      <div className="home-dashboard">
        <p>Error: {error}</p>
      </div>
    );

  return (
    <div className="home-dashboard">
      <div className="section-header">
        <h1>Messages</h1>
      </div>

      <section>
        {conversations.length === 0 ? (
          <div className="ui-card empty-state" style={{ textAlign: 'center', padding: '48px 0' }}>
            <h3 style={{ marginBottom: '16px' }}>No messages yet</h3>
            <p style={{ color: 'var(--muted)', marginBottom: '24px' }}>
              Connect with people from Discover to start a conversation.
            </p>
            <Link
              href="/campus/discover"
              className="btn-small btn-primary"
              style={{
                display: 'inline-block',
                padding: '10px 20px',
                borderRadius: '20px',
                background: 'var(--pink)',
                color: 'white',
              }}
            >
              Go to Discover
            </Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {conversations.map((conv) => {
              const u = conv.otherUser;
              const initial = u.displayName?.slice(0, 1).toUpperCase() ?? 'U';

              let lastMsgTime = '';
              let lastMsgDisplay = 'No messages yet';
              if (conv.lastMessage) {
                const date = new Date(conv.lastMessage.createdAt);
                const now = new Date();
                const dateDay = new Date(date.getFullYear(), date.getMonth(), date.getDate());
                const nowDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
                const diffTime = Math.abs(nowDay.getTime() - dateDay.getTime());
                const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

                if (diffDays === 0) {
                  lastMsgTime = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                } else if (diffDays === 1) {
                  lastMsgTime = 'Yesterday';
                } else if (diffDays < 7) {
                  lastMsgTime = date.toLocaleDateString([], { weekday: 'short' });
                } else {
                  lastMsgTime = date.toLocaleDateString([], {
                    year: '2-digit',
                    month: '2-digit',
                    day: '2-digit',
                  });
                }

                if (conv.lastMessage.type === 'IMAGE') lastMsgDisplay = '🖼 Image';
                else if (conv.lastMessage.type === 'GIF') lastMsgDisplay = '📼 GIF';
                else if (conv.lastMessage.type === 'STICKER') lastMsgDisplay = '🌟 Sticker';
                else lastMsgDisplay = conv.lastMessage.content;
              }

              return (
                <Link
                  key={conv.id}
                  href={`/campus/messages/${u.id}`}
                  style={{ textDecoration: 'none', color: 'inherit' }}
                >
                  <div
                    className="ui-card"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '16px',
                      padding: '16px',
                      cursor: 'pointer',
                      transition: 'background 0.2s',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--lilac)')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = '#fff')}
                  >
                    {u.avatarConfig ? (
                      <CampuslyAvatar config={u.avatarConfig} size={56} />
                    ) : u.profilePhotoId && !u.profilePhotoId.startsWith('AVATAR_') ? (
                      <PhotoPreview
                        src={u.profilePhotoId}
                        alt="Profile"
                        className="profile-avatar-img large"
                        style={{ width: '56px', height: '56px' }}
                      />
                    ) : (
                      <span
                        className="profile-avatar large"
                        style={{
                          width: '56px',
                          height: '56px',
                          fontSize: '24px',
                          background: '#e0e0e0',
                        }}
                      >
                        {initial}
                      </span>
                    )}

                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                        }}
                      >
                        <h3
                          style={{
                            margin: 0,
                            fontSize: '16px',
                            fontWeight: conv.unreadCount > 0 ? '600' : '500',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                          }}
                        >
                          {u.displayName || 'Unknown'}
                          {conv.muted && <span style={{ fontSize: '12px', opacity: 0.5 }}>🔕</span>}
                        </h3>
                        {lastMsgTime && (
                          <span
                            style={{
                              fontSize: '12px',
                              color: conv.unreadCount > 0 ? 'var(--pink)' : 'var(--muted)',
                            }}
                          >
                            {lastMsgTime}
                          </span>
                        )}
                      </div>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          marginTop: '4px',
                        }}
                      >
                        <p
                          style={{
                            margin: 0,
                            fontSize: '14px',
                            color: conv.unreadCount > 0 ? 'var(--ink)' : 'var(--muted)',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            fontWeight: conv.unreadCount > 0 ? '600' : '400',
                          }}
                        >
                          {lastMsgDisplay}
                        </p>
                        {conv.unreadCount > 0 && (
                          <span
                            style={{
                              background: 'var(--pink)',
                              color: 'white',
                              fontSize: '12px',
                              fontWeight: 'bold',
                              padding: '2px 8px',
                              borderRadius: '12px',
                              marginLeft: '8px',
                            }}
                          >
                            {conv.unreadCount}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
