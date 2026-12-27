import Form from "next/form";
import { BotaoEnviar, EsperaLink } from "@/components/Espera";
import Link from "next/link";
import { exigirNivel } from "@/lib/sessao";
import { CARGOS } from "@/features/funcionarios/esquema";
import { MINIMO } from "@/lib/permissoes";

const AVISOS: Record<string, string> = { salvo: "Cadastro salvo.", excluido: "Cadastro excluído.", falha: "Não foi possível excluir.", semacesso: "Cadastro salvo, mas o acesso não foi criado. Confira se o e-mail já tem uma conta." };
const caixa = "mt-1 w-full rounded-xl bg-campo px-3 py-2 font-normal";

export default async function Pagina({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const { q = "", situacao = "", cargo = "", ok = "" } = await searchParams;
  const { supabase } = await exigirNivel(MINIMO.gerirFuncionarios);
  let consulta = supabase.from("funcionarios").select("id, nome, cargo, email, ativo").order("nome");
  if (q) consulta = consulta.ilike("nome", `%${q}%`);
  if (situacao) consulta = consulta.eq("ativo", situacao === "ativo");
  if (cargo) consulta = consulta.eq("cargo", cargo);
  const { data, error } = await consulta;
  if (error) console.error("listar funcionarios:", error.code);
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-2xl font-bold">Funcionários</h1>
          <p className="text-destaque">{data?.length ?? 0} resultado(s)</p></div>
        <Link href="/funcionarios/novo" className="botao rounded-full bg-destaque px-5 py-2 font-semibold text-noite">+ Novo<EsperaLink /></Link>
      </div>
      {AVISOS[ok] && <p role="status" className="mt-3 rounded-xl bg-cartao p-3">{AVISOS[ok]}</p>}
      <Form action="/funcionarios" className="mt-4 grid items-end gap-3 rounded-2xl bg-lilas p-4 font-semibold text-noite md:grid-cols-[2fr_1fr_1fr_auto_auto]">
        <label>Nome<input name="q" defaultValue={q} placeholder="Digite para pesquisar" className={caixa} /></label>
        <label>Situação<select name="situacao" defaultValue={situacao} className={caixa}>
          <option value="">Todas</option><option value="ativo">Ativos</option><option value="inativo">Inativos</option></select></label>
        <label>Cargo<select name="cargo" defaultValue={cargo} className={caixa}>
          <option value="">Todos</option>{CARGOS.map((c) => <option key={c}>{c}</option>)}</select></label>
        <BotaoEnviar className="rounded-full bg-cartao px-5 py-2 text-lilas">Filtrar</BotaoEnviar>
        <Link href="/funcionarios" className="link py-2 underline">Limpar</Link>
      </Form>
      {error ? <p role="alert" className="mt-4 text-rose-300">Não foi possível carregar (código {error.code}).</p>
      : !data.length ? <p className="mt-4 rounded-2xl bg-lilas p-6 text-noite">Nenhum funcionário encontrado. Use “+ Novo” ou limpe os filtros.</p>
      : <ul className="mt-4 space-y-2">{data.map((f) => (
          <li key={f.id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-lilas p-3 text-noite">
            <span aria-hidden className="flex size-11 items-center justify-center rounded-full bg-cartao font-bold text-lilas">{f.nome[0].toUpperCase()}</span>
            <div className="min-w-0 flex-1"><p className="font-semibold">{f.nome}</p><p className="truncate text-sm">{f.email}</p></div>
            <span className="rounded-full bg-campo px-3 py-1 text-sm">{f.cargo}</span>
            <span className={`rounded-full px-3 py-1 text-sm ${f.ativo ? "bg-green-200" : "bg-gray-300"}`}>{f.ativo ? "Ativo" : "Inativo"}</span>
            <Link href={`/funcionarios/${f.id}`} className="botao rounded-full border border-noite/30 px-4 py-1">Ver e editar<EsperaLink /></Link>
          </li>))}</ul>}
    </>
  );
}
