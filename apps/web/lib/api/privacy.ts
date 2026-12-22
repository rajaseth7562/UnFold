const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? '/api/v1';

export async function getPrivacySettings() {
  const res = await fetch(`${API_BASE_URL}/privacy/settings`, { credentials: 'include' });
  if (!res.ok) throw new Error('Failed to fetch privacy settings');
  return res.json();
}

export async function updatePrivacySettings(data: any) {
  const res = await fetch(`${API_BASE_URL}/privacy/settings`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    credentials: 'include',
  });
  if (!res.ok) throw new Error('Failed to update privacy settings');
  return res.json();
}
