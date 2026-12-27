import { PaginaCadastro, type Busca } from "@/features/cadastros/Paginas";
import { AVISOS } from "@/features/cadastros/Lista";
import { NovaMatricula } from "@/features/matriculas/NovaMatricula";
import { encerrar } from "@/features/matriculas/acoes";
import { DIAS, FAIXAS } from "@/features/matriculas/horarios";
import { BotaoEnviar } from "@/components/Espera";
import { obterSessao } from "@/lib/sessao";
import { pode } from "@/lib/permissoes";

export default async function Pagina({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Busca }) {
  const { id } = await params;
  const { ok = "" } = await searchParams;
  if (id === "novo") return <PaginaCadastro tipo="alunos" id={id} voltar="/alunos" />;
  const { supabase, nivel } = await obterSessao();
  const [minhas, cursos, ocupadas, limite] = await Promise.all([
    supabase.from("matriculas").select("id, dia, faixa, ativo, cursos(nome)").eq("aluno_id", id).order("ativo", { ascending: false }).order("dia"),
    supabase.from("cursos").select("id, nome").eq("ativo", true).order("nome"),
    supabase.from("matriculas").select("dia, faixa, alunos!inner(ativo)").eq("ativo", true).eq("alunos.ativo", true),
    supabase.rpc("limite_laboratorio"),
  ]);
  const horarios = DIAS.flatMap((dia, i) => FAIXAS.map((faixa) => {
    const vagas = (limite.data ?? 0) - (ocupadas.data?.filter((o) => o.dia === i + 1 && o.faixa === faixa).length ?? 0);
    return { valor: `${i + 1}|${faixa}`, lotado: vagas <= 0, rotulo: `${dia}, ${faixa} (${vagas <= 0 ? "lotado" : `${vagas} vaga(s)`})` };
  }));
  const edita = pode(nivel, "editarAcademico");
  return (
    <PaginaCadastro tipo="alunos" id={id} voltar="/alunos">
      {AVISOS[ok] && <p role="status" className="mt-3 rounded-xl bg-cartao p-3">{AVISOS[ok]}</p>}
      <h2 className="mt-6 text-xl font-semibold">Matrículas</h2>
      {!minhas.data?.length && <p className="mt-2">Nenhuma matrícula ainda.</p>}
      <ul className="mt-2 space-y-2">{minhas.data?.map((m) => (
        <li key={m.id} className="flex items-center gap-3 rounded-2xl bg-lilas p-3 text-noite">
          <span className="flex-1">{(m.cursos as unknown as { nome: string }).nome} · {DIAS[m.dia - 1]}, {m.faixa}{!m.ativo && " (encerrada)"}</span>
          {edita && m.ativo && <form action={encerrar.bind(null, id, m.id)}><BotaoEnviar className="rounded-full border border-noite/30 px-4 py-1">Encerrar</BotaoEnviar></form>}
        </li>))}</ul>
      {edita && <NovaMatricula aluno={id} cursos={cursos.data ?? []} horarios={horarios} />}
    </PaginaCadastro>
  );
}
