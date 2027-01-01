import { Importador } from "@/features/importacao/Importador";
import { exigirNivel } from "@/lib/sessao";

export default async function Pagina() {
  const { supabase } = await exigirNivel(3);
  const { data } = await supabase.from("importacoes").select("*").order("criado_em", { ascending: false }).limit(5);
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <h1 className="text-center text-2xl font-bold">Importar alunos</h1>
      <Importador />
      {!!data?.length && <section><h2 className="font-semibold">Últimas importações</h2>
        <ul className="text-sm">{data.map((i) => <li key={i.id}>{new Date(i.criado_em).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })} · {i.origem} · {i.arquivo} · {i.importados} importado(s)</li>)}</ul></section>}
    </div>
  );
}
