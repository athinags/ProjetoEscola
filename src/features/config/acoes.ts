"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { obterSessao } from "@/lib/sessao";

export async function mudarTema(tema: "claro" | "escuro") {
  (await cookies()).set("tema", tema, { maxAge: 60 * 60 * 24 * 365, path: "/" });
  redirect("/configuracoes");
}
export async function mudarSenha(form: FormData) {
  const password = String(form.get("senha") ?? "");
  const { supabase } = await obterSessao();
  const ok = password.length >= 8 && !(await supabase.auth.updateUser({ password })).error;
  redirect(`/configuracoes?ok=${ok ? "senha" : "erro"}`);
}
