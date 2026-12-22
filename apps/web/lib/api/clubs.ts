export interface Club {
  id: string;
  name: string;
  shortDescription: string;
  description: string;
  category: string;
  logoId?: string | null;
  coverId?: string | null;
  ownerId: string;
  collegeId: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  _count?: {
    members: number;
    events: number;
  };
}

export interface ClubDetail extends Club {
  owner: {
    id: string;
    profile: {
      displayName: string | null;
      profilePhotoId: string | null;
      avatarConfig?: Record<string, unknown> | null;
    } | null;
  };
  events: Array<{
    id: string;
    name: string;
    startTime: string;
    location?: string | null;
  }>;
}

const api = process.env.NEXT_PUBLIC_API_BASE_URL ?? '/api/v1';

export async function getClubs(search?: string, category?: string): Promise<Club[]> {
  const params = new URLSearchParams();
  if (search) params.append('search', search);
  if (category && category !== 'ALL') params.append('category', category);
  
  const query = params.toString();
  const url = `${api}/clubs${query ? `?${query}` : ''}`;
  
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error('Failed to fetch clubs');
  
  const data = await res.json();
  return data.data;
}

export async function getClub(id: string): Promise<ClubDetail> {
  const res = await fetch(`${api}/clubs/${id}`, { cache: 'no-store' });
  if (!res.ok) throw new Error('Failed to fetch club');
  
  const data = await res.json();
  return data.data;
}

export async function createClub(data: any): Promise<Club> {
  const res = await fetch(`${api}/clubs`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to create club');
  return (await res.json()).data;
}

export async function joinClub(id: string): Promise<void> {
  const res = await fetch(`${api}/clubs/${id}/membership`, { method: 'POST' });
  if (!res.ok) throw new Error('Failed to join club');
}

export async function leaveClub(id: string): Promise<void> {
  const res = await fetch(`${api}/clubs/${id}/membership`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to leave club');
}

export async function getClubMembers(id: string): Promise<any[]> {
  const res = await fetch(`${api}/clubs/${id}/members`, { cache: 'no-store' });
  if (!res.ok) throw new Error('Failed to fetch members');
  return (await res.json()).data;
}
