"use client";
import Link from "next/link";
import { useActionState } from "react";
import { BotaoEnviar, EsperaLink } from "@/components/Espera";
import { excluir, salvar, type Estado } from "./acoes";
import { ENTIDADES, type Tipo } from "./config";

type Props = { tipo: Tipo; id: string; voltar: string; inicial: Record<string, string>; podeEditar: boolean; podeExcluir: boolean };
const caixa = "mt-1 w-full rounded-xl bg-campo px-3 py-2 font-normal";

export function Formulario({ inicial, podeEditar, podeExcluir, ...alvo }: Props) {
  const [estado, acao] = useActionState<Estado, FormData>(salvar.bind(null, alvo), { erro: "" });
  const v = estado.valores ?? inicial;
  return (
    <div className="rounded-2xl bg-lilas p-6 text-noite">
      <form action={acao}>
        <fieldset disabled={!podeEditar} className="space-y-4 font-semibold">
          {ENTIDADES[alvo.tipo].campos.map((c) => c.tipo === "sim"
            ? <label key={c.nome} className="flex gap-2"><input type="checkbox" name={c.nome} defaultChecked={v[c.nome] === "on" || v[c.nome] === "true"} />{c.rotulo}</label>
            : <label key={c.nome} className="block">{c.rotulo}{c.obrigatorio && " *"}
                {c.tipo === "area" ? <textarea name={c.nome} defaultValue={v[c.nome]} className={caixa} />
                  : <input type={c.tipo === "data" ? "date" : "text"} name={c.nome} defaultValue={v[c.nome]} required={c.obrigatorio} inputMode={c.tipo === "numero" ? "numeric" : undefined} className={caixa} />}
              </label>)}
          <label className="block">Situação
            <select key={v.ativo} name="ativo" defaultValue={v.ativo ?? "true"} className={caixa}><option value="true">Ativo</option><option value="false">Inativo</option></select>
          </label>
        </fieldset>
        {estado.erro && <p role="alert" className="mt-3 text-red-700">{estado.erro}</p>}
        <div className="mt-4 flex items-center gap-4">
          {podeEditar && <BotaoEnviar className="rounded-full bg-cartao px-6 py-2 text-lilas">Salvar</BotaoEnviar>}
          <Link href={alvo.voltar} className="link underline">Voltar<EsperaLink /></Link>
        </div>
      </form>
      {podeExcluir && alvo.id !== "novo" && (
        <form action={excluir.bind(null, alvo)} className="mt-6 border-t border-noite/20 pt-4"
          onSubmit={(e) => { if (!confirm("Excluir definitivamente? Para manter o histórico, prefira Inativo.")) e.preventDefault(); }}>
          <BotaoEnviar className="rounded-full px-3 py-1 text-red-700 underline">Excluir</BotaoEnviar>
        </form>
      )}
    </div>
  );
}
