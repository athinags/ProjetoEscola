"use server";
import { redirect } from "next/navigation";
import { criarSupabase } from "@/lib/supabase";

export type EstadoLogin = { erro: string; email: string };
export async function entrar(_: EstadoLogin, form: FormData): Promise<EstadoLogin> {
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("senha") ?? "");
  if (!email || !password) return { email, erro: "Preencha o e-mail e a senha." };
  const supabase = await criarSupabase();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { email, erro: error.code === "invalid_credentials"
    ? "E-mail ou senha incorretos." : "Não foi possível entrar. Tente novamente em instantes." };
  redirect("/inicio");
}
export async function sair() {
  await (await criarSupabase()).auth.signOut();
  redirect("/login");
}
