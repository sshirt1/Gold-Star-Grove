import { createClient } from '@supabase/supabase-js';

// These two values are designed to be public (they ship inside every web page).
// Data is protected by the row-level security rules in supabase/schema.sql.
export const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || 'https://nktcagxllusndvldkdxn.supabase.co';
export const SUPABASE_KEY =
  import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_XGa9-FO-Ch7ZgxnfE4bEhQ_QFHvUxH1';

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, storageKey: 'gsg-auth' },
});

/** Kid logins use a username; behind the scenes it becomes this pretend email address. */
export const KID_EMAIL_DOMAIN = 'kids.goldstargroove.app';
export const kidEmail = (username: string) =>
  `${username.trim().toLowerCase()}@${KID_EMAIL_DOMAIN}`;
