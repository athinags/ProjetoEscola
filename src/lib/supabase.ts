import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
export async function criarSupabase() {
  const loja = await cookies();
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    cookies: {
      getAll: () => loja.getAll(),
      setAll: (lista) => {
        // Em Server Components não se grava cookie; o proxy renova a sessão.
        try { lista.forEach((c) => loja.set(c.name, c.value, c.options)); } catch {}
      },
    },
  });
}
