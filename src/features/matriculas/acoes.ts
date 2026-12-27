"use server";
import { redirect } from "next/navigation";
import { exigirNivel } from "@/lib/sessao";
import { MINIMO } from "@/lib/permissoes";

export async function matricular(aluno_id: string, _: string, form: FormData): Promise<string> {
  const { supabase } = await exigirNivel(MINIMO.editarAcademico);
  const [dia, faixa] = String(form.get("horario") ?? "").split("|");
  const curso_id = String(form.get("curso") ?? "");
  if (!curso_id || !faixa) return "Escolha o curso e o horário.";
  // A lotação é conferida pelo banco, na mesma transação da gravação.
  const { error } = await supabase.from("matriculas").insert({ aluno_id, curso_id, dia: Number(dia), faixa });
  if (error) return error.message === "LOTADO" ? "A sala está cheia nesse dia e horário. Escolha outro."
    : error.code === "23505" ? "O aluno já está matriculado nesse horário." : `Não foi possível matricular (código ${error.code}).`;
  redirect(`/alunos/${aluno_id}?ok=salvo`);
}
export async function encerrar(aluno_id: string, id: string) {
  const { supabase } = await exigirNivel(MINIMO.editarAcademico);
  const { error } = await supabase.from("matriculas").update({ ativo: false }).eq("id", id).select("id").single();
  redirect(`/alunos/${aluno_id}?ok=${error ? "falha" : "salvo"}`);
}
