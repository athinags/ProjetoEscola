"use server";
import { redirect } from "next/navigation";
import { obterSessao } from "@/lib/sessao";

export async function mudarSenha(form: FormData) {
  const password = String(form.get("senha") ?? "");
  const { supabase } = await obterSessao();
  const ok = password.length >= 8 && !(await supabase.auth.updateUser({ password })).error;
  redirect(`/configuracoes?ok=${ok ? "senha" : "erro"}`);
}
