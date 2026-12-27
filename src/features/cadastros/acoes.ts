"use server";
import { redirect } from "next/navigation";
import { exigirNivel } from "@/lib/sessao";
import { MINIMO } from "@/lib/permissoes";
import { ENTIDADES, type Tipo } from "./config";
import { montarEsquema } from "./esquema";

type Alvo = { tipo: Tipo; id: string; voltar: string; };
export type Estado = { erro: string; valores?: Record<string, string> };

export async function salvar({ tipo, id, voltar }: Alvo, _: Estado, form: FormData): Promise<Estado> {
  const { supabase } = await exigirNivel(ENTIDADES[tipo].editar);
  const valores = Object.fromEntries(form) as Record<string, string>;
  const r = montarEsquema(ENTIDADES[tipo].campos).safeParse(valores);
  if (!r.success) return { erro: r.error.issues[0].message, valores };
  const dados = r.data;
  const { data, error } = await (id === "novo" ? supabase.from(tipo).insert(dados) : supabase.from(tipo).update(dados).eq("id", id))
    .select("id").single();
  if (error) return { valores, erro: error.code === "23505" ? (tipo === "alunos" ? "Já existe um aluno com este CPF." : "Já existe um cadastro com este nome.") : `Não foi possível salvar (código ${error.code}).` };
  redirect(tipo === "alunos" ? `/alunos/${data.id}?ok=salvo` : `${voltar}?ok=salvo`);
}
export async function excluir({ tipo, id, voltar }: Alvo) {
  const { supabase } = await exigirNivel(MINIMO.excluir);
  const { error } = await supabase.from(tipo).delete().eq("id", id).select("id").single();
  redirect(`${voltar}?ok=${error ? "falha" : "excluido"}`);
}
