import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_KEY;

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

// Expected Supabase schema:
// table: messages
// columns: id (uuid, pk), session_id (text), role (text), content (text), topic (text, nullable), created_at (timestamptz)
export const supabase = createClient(supabaseUrl, supabaseAnonKey);
