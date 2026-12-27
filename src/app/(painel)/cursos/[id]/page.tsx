import { PaginaCadastro } from "@/features/cadastros/Paginas";
import { DIAS } from "@/features/matriculas/horarios";
import { obterSessao } from "@/lib/sessao";

export default async function Pagina({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await obterSessao();
  const lista = id === "novo" ? [] : (await supabase.from("matriculas").select("id, dia, faixa, alunos!inner(nome)").eq("curso_id", id).eq("ativo", true).eq("alunos.ativo", true).order("dia")).data ?? [];
  return (
    <PaginaCadastro tipo="cursos" id={id} voltar="/cursos">
      {id !== "novo" && <section className="mt-6"><h2 className="text-xl font-semibold">Alunos matriculados</h2>
        {!lista.length && <p className="mt-2">Nenhum aluno neste curso.</p>}
        <ul className="mt-2 space-y-1">{lista.map((m) => <li key={m.id} className="rounded-xl bg-lilas px-3 py-2 text-noite">{(m.alunos as unknown as { nome: string }).nome} · {DIAS[m.dia - 1]}, {m.faixa}</li>)}</ul>
      </section>}
    </PaginaCadastro>
  );
}
