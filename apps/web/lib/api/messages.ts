const api = process.env.NEXT_PUBLIC_API_BASE_URL ?? '/api/v1';

export async function getConversations() {
  const res = await fetch(`${api}/messages/conversations`, { credentials: 'include' });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function startConversation(recipientId: string) {
  const res = await fetch(`${api}/messages/conversations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ recipientId }),
    credentials: 'include',
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function getConversationMessages(conversationId: string) {
  const res = await fetch(`${api}/messages/conversations/${conversationId}`, { credentials: 'include' });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function sendMessage(conversationId: string, content: string, type = 'TEXT', metadata: any = null) {
  const res = await fetch(`${api}/messages/conversations/${conversationId}/messages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ content, type, metadata }),
    credentials: 'include',
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function markAsRead(conversationId: string) {
  const res = await fetch(`${api}/messages/conversations/${conversationId}/read`, {
    method: 'POST',
    credentials: 'include',
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function updateConversationSettings(conversationId: string, settings: { muted?: boolean; theme?: string }) {
  const res = await fetch(`${api}/messages/conversations/${conversationId}/settings`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(settings),
    credentials: 'include',
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function clearChat(conversationId: string) {
  const res = await fetch(`${api}/messages/conversations/${conversationId}/clear`, {
    method: 'POST',
    credentials: 'include',
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function deleteConversation(conversationId: string) {
  const res = await fetch(`${api}/messages/conversations/${conversationId}/delete`, {
    method: 'POST',
    credentials: 'include',
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function blockUser(conversationId: string, blocked: boolean) {
  const res = await fetch(`${api}/messages/conversations/${conversationId}/block`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ blocked }),
    credentials: 'include',
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function uploadMedia(conversationId: string, file: File) {
  const formData = new FormData();
  formData.append('file', file);
  
  const res = await fetch(`${api}/messages/conversations/${conversationId}/media`, {
    method: 'POST',
    body: formData,
    credentials: 'include',
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function uploadBackground(conversationId: string, file: File) {
  const formData = new FormData();
  formData.append('file', file);
  
  const res = await fetch(`${api}/messages/conversations/${conversationId}/background`, {
    method: 'POST',
    body: formData,
    credentials: 'include',
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}
