"use client";
import Link from "next/link";
import { BotaoEnviar, EsperaLink } from "@/components/Espera";
import { useActionState, useState } from "react";
import { CARGOS } from "./esquema";
import { excluir, salvar, type Estado } from "./acoes";

const CAMPOS = [["nome","Nome completo"],["cpf","CPF (opcional)"],["email","E-mail"],["telefone","Telefone (opcional)"]];
const caixa = "mt-1 w-full rounded-xl bg-campo px-3 py-2";

export function Formulario({ id, inicial, temAcesso }: { id: string; inicial: Record<string, string>; temAcesso: boolean }) {
  const [criar, setCriar] = useState(false);
  const [estado, acao] = useActionState<Estado, FormData>(salvar.bind(null, id), { erro: "" });
  const v = estado.valores ?? inicial;
  return (
    <div className="mx-auto max-w-xl rounded-2xl bg-lilas p-6 text-noite">
      <form action={acao} className="space-y-4">
        {CAMPOS.map(([nome, rotulo]) => (
          <label key={nome} className="block font-semibold">{rotulo}{["nome","email"].includes(nome) && " *"}
            <input name={nome} defaultValue={v[nome]} required={["nome","email"].includes(nome)} type={nome === "email" ? "email" : "text"} className={caixa} />
          </label>
        ))}
        <label className="block font-semibold">Cargo *
          <select key={v.cargo} name="cargo" required defaultValue={v.cargo ?? ""} className={caixa}>
            <option value="" disabled>Selecione</option>{CARGOS.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
        <label className="block font-semibold">Situação
          <select key={v.ativo} name="ativo" defaultValue={v.ativo ?? "true"} className={caixa}>
            <option value="true">Ativo</option><option value="false">Inativo</option>
          </select>
        </label>
        <fieldset className="rounded-xl border border-noite/20 p-4">
          <legend className="px-1 font-semibold">Acesso ao sistema</legend>
          {temAcesso ? <p>Este funcionário já possui acesso.</p> : <>
            <label className="flex gap-2"><input type="checkbox" name="criarAcesso" checked={criar} onChange={(e) => setCriar(e.target.checked)} />Criar acesso agora</label>
            {criar && <div className="mt-3 space-y-3">
              <label className="block font-semibold">Senha provisória *<input name="senha" type="password" minLength={8} required autoComplete="new-password" className={caixa} /></label>
              <label className="block font-semibold">Nível de acesso
                <select key={v.papel} name="papel" defaultValue={v.papel ?? "monitor"} className={caixa}>
                  <option value="monitor">1 · Monitor (consultas)</option><option value="professor">2 · Professor (horários)</option>
                  <option value="funcionario">3 · Funcionário (alunos e cursos)</option><option value="administrador">4 · Administrador (tudo)</option>
                </select>
              </label>
            </div>}
          </>}
        </fieldset>
        {estado.erro && <p role="alert" className="text-red-700">{estado.erro}</p>}
        <div className="flex items-center gap-4">
          <BotaoEnviar className="rounded-full bg-cartao px-6 py-2 text-lilas">Salvar</BotaoEnviar>
          <Link href="/funcionarios" className="link underline">Cancelar<EsperaLink /></Link>
        </div>
      </form>
      {id !== "novo" && (
        <form action={excluir.bind(null, id)} className="mt-6 border-t border-noite/20 pt-4"
          onSubmit={(e) => { if (!confirm("Excluir definitivamente? Para manter o histórico, prefira marcar como Inativo.")) e.preventDefault(); }}>
          <BotaoEnviar className="rounded-full px-3 py-1 text-red-700 underline">Excluir cadastro</BotaoEnviar>
        </form>
      )}
    </div>
  );
}
