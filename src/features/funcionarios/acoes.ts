"use server";
import { redirect } from "next/navigation";
import { exigirNivel } from "@/lib/sessao";
import { MINIMO } from "@/lib/permissoes";
import { criarSupabaseAdmin } from "@/lib/supabase-admin";
import { acesso, esquema } from "./esquema";

export type Estado = { erro: string; valores?: Record<string, string> };

export async function salvar(id: string, _: Estado, form: FormData): Promise<Estado> {
  const { supabase } = await exigirNivel(MINIMO.gerirFuncionarios);
  const { senha = "", ...valores } = Object.fromEntries(form) as Record<string, string>;
  const r = esquema.safeParse(valores);
  if (!r.success) return { erro: r.error.issues[0].message, valores };

  // Valida o acesso antes de gravar, para não salvar o cadastro pela metade.
  const criar = valores.criarAcesso === "on";
  const conta = criar ? acesso.safeParse({ senha, papel: valores.papel }) : null;
  if (conta && !conta.success) return { erro: conta.error.issues[0].message, valores };
  const admin = criar ? criarSupabaseAdmin() : null;
  if (criar && !admin) return { erro: "Para criar acessos, configure SUPABASE_SECRET_KEY no .env.local.", valores };

  const tabela = supabase.from("funcionarios");
  const { data, error } = await (id === "novo" ? tabela.insert(r.data) : tabela.update(r.data).eq("id", id))
    .select("id").single();
  if (error) {
    console.error("salvar funcionario:", error.code); // só o código, sem dados pessoais
    return { valores, erro: error.code === "23505" ? "Já existe um funcionário com este CPF ou e-mail." : `Não foi possível salvar (código ${error.code}).` };
  }

  if (admin && conta?.success) {
    const novo = await admin.auth.admin.createUser({ email: r.data.email, password: conta.data.senha, email_confirm: true });
    const perfil = novo.data.user && await admin.from("perfis")
      .update({ nome: r.data.nome, papel: conta.data.papel, ativo: r.data.ativo, funcionario_id: data.id })
      .eq("id", novo.data.user.id);
    if (!perfil || perfil.error) redirect("/funcionarios?ok=semacesso");
  }
  redirect("/funcionarios?ok=salvo");
}
export async function excluir(id: string) {
  const { supabase } = await exigirNivel(MINIMO.excluir);
  const { error } = await supabase.from("funcionarios").delete().eq("id", id).select("id").single();
  redirect(error ? "/funcionarios?ok=falha" : "/funcionarios?ok=excluido");
}
