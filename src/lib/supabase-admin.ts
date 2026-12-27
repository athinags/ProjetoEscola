import "server-only";
import { createClient } from "@supabase/supabase-js";
/** Ignora o RLS: usar somente no servidor e depois de conferir o nível de quem pediu. */
export function criarSupabaseAdmin() {
  const chave = process.env.SUPABASE_SECRET_KEY;
  return chave ? createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, chave, { auth: { persistSession: false, autoRefreshToken: false } }) : null;
}
