import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { destino } from "@/features/auth/rotas";

export async function proxy(req: NextRequest) {
  let res = NextResponse.next({ request: req });
  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (lista) => {
        lista.forEach((c) => req.cookies.set(c.name, c.value));
        res = NextResponse.next({ request: req });
        lista.forEach((c) => res.cookies.set(c.name, c.value, c.options));
      },
    },
  });
  const { data } = await supabase.auth.getUser();
  const para = destino(req.nextUrl.pathname, !!data.user);
  if (!para) return res;
  const redir = NextResponse.redirect(new URL(para, req.url));
  res.cookies.getAll().forEach((c) => redir.cookies.set(c));
  return redir;
}
export const config = { matcher: ["/((?!_next|favicon.ico).*)"] };
