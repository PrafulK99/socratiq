import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_KEY;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    "Missing SUPABASE_URL or SUPABASE_ANON_KEY (or SUPABASE_KEY) in environment"
  );
}

if (!supabaseUrl.startsWith("https://")) {
  throw new Error(
    "Invalid SUPABASE_URL: use the HTTPS project URL from Supabase (e.g. https://<project-ref>.supabase.co). Do not use the Postgres connection string."
  );
}

// Expected Supabase schema (minimum):
// table: messages
// columns: id (uuid, pk), user_id (uuid, nullable), session_id (text), role (text), content (text), topic (text, nullable), mode (text, nullable), created_at (timestamptz)
// table: progress_records
// columns: id (uuid, pk), user_id (uuid), session_id (text), topic (text), mode (text), is_correct (bool), hint_level (int), difficulty (text), created_at (timestamptz)
// table: profiles
// columns: id (uuid, pk = auth.users.id), email (text), role (text), created_at (timestamptz)
// table: assessment_attempts
// columns: id (uuid, pk), user_id (uuid), topic (text), mode (text), score (int), max_score (int), created_at (timestamptz)
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export const supabaseAdmin = supabaseServiceRoleKey
  ? createClient(supabaseUrl, supabaseServiceRoleKey)
  : supabase;
