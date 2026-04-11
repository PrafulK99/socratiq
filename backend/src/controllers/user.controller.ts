import type { Response, NextFunction } from 'express';
import type { AuthenticatedRequest } from '../middleware/auth.middleware';
import { supabaseAdmin } from '../lib/supabase';

type GoogleAuthBody = {
  id?: string;
  email?: string;
  name?: string;
  avatar_url?: string | null;
};

export async function googleAuthHandler(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const body = (req.body || {}) as GoogleAuthBody;

    if (!req.user?.id) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    if (body.id && body.id !== req.user.id) {
      return res.status(403).json({ error: 'User mismatch for authenticated session' });
    }

    if (body.email && req.user.email && body.email !== req.user.email) {
      return res.status(403).json({ error: 'Email mismatch for authenticated session' });
    }

    const id = req.user.id;
    const email = req.user.email || body.email;

    if (!email) {
      return res.status(400).json({ error: 'Authenticated user email is required' });
    }

    const now = new Date().toISOString();
    const payload = {
      id,
      email,
      name: body.name || email.split('@')[0],
      avatar_url: body.avatar_url || null,
      last_login: now,
    };

    const { data: existingUser, error: readError } = await supabaseAdmin
      .from('users')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (readError) {
      return res.status(500).json({ error: readError.message });
    }

    const writePayload = existingUser
      ? payload
      : {
          ...payload,
          created_at: now,
        };

    const { data: savedUser, error: writeError } = await supabaseAdmin
      .from('users')
      .upsert(writePayload, { onConflict: 'id' })
      .select('*')
      .single();

    if (writeError) {
      return res.status(500).json({ error: writeError.message });
    }

    return res.json({ user: savedUser });
  } catch (error) {
    return next(error);
  }
}
