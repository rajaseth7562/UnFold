const api = process.env.NEXT_PUBLIC_API_BASE_URL ?? '/api/v1';

export async function sendConnectionRequest(userId: string) {
  const res = await fetch(`${api}/connections/request`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId }),
    credentials: 'include',
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function acceptConnectionRequest(requestId: string) {
  const res = await fetch(`${api}/connections/request/${requestId}/accept`, {
    method: 'POST',
    credentials: 'include',
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function declineConnectionRequest(requestId: string) {
  const res = await fetch(`${api}/connections/request/${requestId}/decline`, {
    method: 'POST',
    credentials: 'include',
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function cancelConnectionRequest(userId: string) {
  const res = await fetch(`${api}/connections/request/${userId}`, {
    method: 'DELETE',
    credentials: 'include',
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function removeConnection(userId: string) {
  const res = await fetch(`${api}/connections/${userId}`, {
    method: 'DELETE',
    credentials: 'include',
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function getIncomingRequests() {
  const res = await fetch(`${api}/connections/requests`, { credentials: 'include' });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function getConnections() {
  const res = await fetch(`${api}/connections`, { credentials: 'include' });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}
