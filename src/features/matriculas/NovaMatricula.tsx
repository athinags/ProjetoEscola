"use client";
import { useActionState } from "react";
import { BotaoEnviar } from "@/components/Espera";
import { matricular } from "./acoes";

type Opcao = { valor: string; rotulo: string; lotado: boolean };
const caixa = "mt-1 w-full rounded-xl bg-campo px-3 py-2 font-normal";
export function NovaMatricula({ aluno, cursos, horarios }: { aluno: string; cursos: { id: string; nome: string }[]; horarios: Opcao[] }) {
  const [erro, acao] = useActionState(matricular.bind(null, aluno), "");
  return (
    <form action={acao} className="mt-3 space-y-3 rounded-2xl bg-lilas p-4 font-semibold text-noite">
      <label className="block">Curso<select name="curso" required className={caixa}><option value="">Selecione</option>{cursos.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}</select></label>
      <label className="block">Dia e horário<select name="horario" required className={caixa}><option value="">Selecione</option>
        {horarios.map((h) => <option key={h.valor} value={h.valor} disabled={h.lotado}>{h.rotulo}</option>)}</select></label>
      {erro && <p role="alert" className="text-red-700">{erro}</p>}
      <BotaoEnviar className="rounded-full bg-cartao px-5 py-2 text-lilas">Matricular</BotaoEnviar>
    </form>
  );
}
