import Link from "next/link";
import Form from "next/form";
import { notFound } from "next/navigation";
import { BotaoEnviar, EsperaLink } from "@/components/Espera";
import { exigirNivel } from "@/lib/sessao";
import { pode } from "@/lib/permissoes";
import { ENTIDADES, type Tipo } from "./config";
import { Formulario } from "./Formulario";
import { AVISOS, Lista, type Item } from "./Lista";

export type Busca = Promise<Record<string, string | undefined>>;
const caixa = "mt-1 w-full rounded-xl bg-campo px-3 py-2 font-normal";

export async function PaginaLista({ tipo, base, titulo, busca }: { tipo: Tipo; base: string; titulo: string; busca: Busca }) {
  const { q = "", situacao = "", ok = "", curso = "", pagina = "1" } = await busca;
  const n = Math.max(1, Number(pagina) || 1);
  const { supabase, nivel } = await exigirNivel(tipo === "salas" ? 4 : 1);
  const colunas = tipo !== "alunos" ? "id, nome, ativo" : "id, nome, ativo, telefone, matriculas(ativo, cursos(nome))" + (curso ? ", filtro:matriculas!inner(id)" : "");
  let consulta = supabase.from(tipo).select(colunas, { count: "exact" }).order("nome").range((n - 1) * 20, n * 20 - 1);
  if (tipo === "alunos" && curso) consulta = consulta.eq("filtro.curso_id", curso).eq("filtro.ativo", true);
  const cursos = tipo === "alunos" ? (await supabase.from("cursos").select("id, nome").order("nome")).data : null;
  if (q) consulta = consulta.ilike("nome", `%${q}%`);
  if (situacao) consulta = consulta.eq("ativo", situacao === "ativo");
  const { data, error, count } = await consulta;
  const ir = (p: number) => `${base}?${new URLSearchParams({ q, situacao, curso, pagina: String(p) })}`;
  type Linha = Item & { telefone?: string; matriculas?: { ativo: boolean; cursos: { nome: string } }[] };
  const itens = ((data ?? []) as unknown as Linha[]).map((l) => ({ ...l, detalhe: l.matriculas &&
    [[...new Set(l.matriculas.filter((m) => m.ativo).map((m) => m.cursos.nome))].join(", ") || "Sem matrícula", l.telefone].filter(Boolean).join(" · ") }));
  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex items-center justify-between"><h1 className="text-2xl font-bold">{titulo}</h1>
        {nivel >= ENTIDADES[tipo].editar && <Link href={`${base}/novo`} className="botao rounded-full bg-destaque px-5 py-2 font-semibold text-noite">+ Novo<EsperaLink /></Link>}
      </div>
      {tipo === "alunos" && nivel >= 3 && <Link href="/alunos/importar" className="botao mt-3 inline-block rounded-full border border-destaque px-5 py-2">Importar planilha<EsperaLink /></Link>}
      {AVISOS[ok] && <p role="status" className="mt-3 rounded-xl bg-cartao p-3">{AVISOS[ok]}</p>}
      <Form action={base} className="mt-4 grid items-end gap-3 rounded-2xl bg-lilas p-4 font-semibold text-noite md:grid-cols-[repeat(auto-fit,minmax(10rem,1fr))]">
        <label>Nome<input name="q" defaultValue={q} className={caixa} /></label>
        <label>Situação<select name="situacao" defaultValue={situacao} className={caixa}><option value="">Todas</option><option value="ativo">Ativos</option><option value="inativo">Inativos</option></select></label>
        {cursos && <label>Curso<select name="curso" defaultValue={curso} className={caixa}><option value="">Todos</option>{cursos.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}</select></label>}
        <BotaoEnviar className="rounded-full bg-cartao px-5 py-2 text-lilas">Filtrar</BotaoEnviar>
      </Form>
      {error ? <p role="alert" className="mt-4 text-rose-300">Não foi possível carregar (código {error.code}).</p> : <Lista itens={itens} base={base} />}
      {(count ?? 0) > 20 && <nav aria-label="Páginas" className="mt-4 flex justify-center gap-4">
        {n > 1 && <Link href={ir(n - 1)} className="underline">Anterior<EsperaLink /></Link>}<span>Página {n} de {Math.ceil(count! / 20)}</span>
        {n * 20 < count! && <Link href={ir(n + 1)} className="underline">Próxima<EsperaLink /></Link>}</nav>}
    </div>
  );
}

export async function PaginaCadastro({ tipo, id, voltar, children }: { tipo: Tipo; id: string; voltar: string; children?: React.ReactNode }) {
  const { editar, titulo } = ENTIDADES[tipo];
  const { supabase, nivel } = await exigirNivel(id === "novo" || tipo === "salas" ? editar : 1);
  let inicial: Record<string, string> = {};
  if (id !== "novo") {
    const { data } = await supabase.from(tipo).select("*").eq("id", id).single();
    if (!data) notFound();
    inicial = Object.fromEntries(Object.entries(data).map(([k, v]) => [k, String(v ?? "")]));
  }
  return (
    <div className="mx-auto max-w-xl">
      <h1 className="mb-4 text-center text-2xl font-bold">{id === "novo" ? `Cadastrar ${titulo}` : `${inicial.nome}`}</h1>
      <Formulario {...{ tipo, id, voltar, inicial }} podeEditar={nivel >= editar} podeExcluir={pode(nivel, "excluir")} />
      {children}
    </div>
  );
}
