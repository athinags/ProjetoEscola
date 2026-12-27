import { redirect } from "next/navigation";
import { criarSupabase } from "./supabase";
import { NIVEL, type Papel } from "./permissoes";

export async function obterSessao() {
  const supabase = await criarSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data } = await supabase.from("perfis").select("nome, papel, ativo").eq("id", user.id).single();
  const nivel = data?.ativo ? NIVEL[data.papel as Papel] : 0;
  return { supabase, nome: data?.nome ?? user.email, nivel };
}
export async function exigirNivel(minimo: number) {
  const sessao = await obterSessao();
  if (sessao.nivel < minimo) redirect("/inicio");
  return sessao;
}
