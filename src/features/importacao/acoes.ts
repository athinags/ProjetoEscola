"use server";
import { exigirNivel } from "@/lib/sessao";
import { MINIMO } from "@/lib/permissoes";
import { classificar, type Existente, type Mapa } from "./regras";

type Planilha = { linhas: Record<string, string>[]; mapa: Mapa };
async function preparar({ linhas, mapa }: Planilha) {
  const { supabase } = await exigirNivel(MINIMO.editarAcademico);
  if (linhas.length > 2000) throw new Error("Limite de 2000 linhas");
  const existentes: Existente[] = [];
  for (let i = 0; ; i += 1000) { // o Supabase devolve no máximo 1000 por consulta
    const { data, error } = await supabase.from("alunos").select("nome, nascimento, cpf, codigo_externo").order("id").range(i, i + 999);
    if (error) throw new Error(error.code);
    existentes.push(...data);
    if (data.length < 1000) break;
  }
  return { supabase, resultado: classificar(linhas, mapa, existentes) };
}
export async function analisar(p: Planilha) {
  return (await preparar(p)).resultado.map(({ numero, dados, status, motivo }) => ({ numero, nome: dados.nome, status, motivo }));
}
export async function importar(p: Planilha, origem: string, arquivo: string) {
  const { supabase, resultado } = await preparar(p); // valida de novo no servidor
  const conta = (s: string) => resultado.filter((l) => l.status === s).length;
  const resumo = { importados: conta("novo"), ignorados: conta("existe"), com_erro: conta("erro") };
  const { error } = await supabase.rpc("importar_alunos", {
    lista: resultado.filter((l) => l.status === "novo").map((l) => l.dados), origem, arquivo,
    ignorados: resumo.ignorados, com_erro: resumo.com_erro,
  });
  return error ? { erro: `Nada foi importado (código ${error.code}).` } : { resumo };
}
