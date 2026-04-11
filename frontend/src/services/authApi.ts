import { apiFetch } from '../lib/api';

export interface GoogleAuthPayload {
  id: string;
  email: string;
  name: string;
  avatar_url?: string | null;
}

export interface AppUser {
  id: string;
  email: string;
  name: string;
  avatar_url?: string | null;
  created_at?: string;
  last_login?: string;
}

export async function syncGoogleUser(payload: GoogleAuthPayload) {
  return apiFetch<{ user: AppUser }>('/api/auth/google', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
