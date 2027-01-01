"use client";
import Link from "next/link";
import { useState, useTransition } from "react";
import { read, utils } from "xlsx";
import { analisar, importar } from "./acoes";
import { CAMPOS, mapear, type Mapa } from "./regras";

const caixa = "mt-1 w-full rounded-xl bg-campo px-3 py-2 font-normal";
const botao = "botao rounded-full bg-cartao px-5 py-2 text-lilas disabled:opacity-60";
const ROTULO = { novo: "Será importado", existe: "Já existe", erro: "Com problema" };

async function ler(arquivo: File) {
  const livro = read(await arquivo.arrayBuffer(), { cellDates: true });
  const brutas = utils.sheet_to_json<Record<string, unknown>>(livro.Sheets[livro.SheetNames[0]], { defval: "" });
  return brutas.map((l) => Object.fromEntries(Object.entries(l).map(([k, v]) =>
    [k, v instanceof Date ? v.toISOString().slice(0, 10) : String(v)])));
}
export function Importador() {
  const [linhas, setLinhas] = useState<Record<string, string>[]>([]);
  const [mapa, setMapa] = useState<Mapa>({});
  const [arquivo, setArquivo] = useState("");
  const [origem, setOrigem] = useState("");
  const [previa, setPrevia] = useState<Awaited<ReturnType<typeof analisar>>>();
  const [fim, setFim] = useState<Awaited<ReturnType<typeof importar>>>();
  const [erro, setErro] = useState("");
  const [ocupado, iniciar] = useTransition();
  const colunas = Object.keys(linhas[0] ?? {});
  const cancelar = () => { setLinhas([]); setPrevia(undefined); setFim(undefined); setErro(""); };
  const tentar = (f: () => Promise<void>) => iniciar(async () => {
    setErro("");
    try { await f(); } catch { setErro("Não foi possível processar. Confira o arquivo (até 2000 linhas) e tente novamente."); }
  });
  const escolher = (f?: File) => f && tentar(async () => {
    const lidas = await ler(f);
    if (!lidas.length) return setErro("A primeira aba da planilha está vazia.");
    setLinhas(lidas); setArquivo(f.name); setMapa(mapear(Object.keys(lidas[0]))); setPrevia(undefined); setFim(undefined);
  });
  const total = (s: string) => previa?.filter((l) => l.status === s).length ?? 0;

  if (fim?.resumo) return (
    <div role="status" className="rounded-2xl bg-lilas p-6 text-noite">
      <p className="font-semibold">Importação concluída: {fim.resumo.importados} importado(s), {fim.resumo.ignorados} já existiam e {fim.resumo.com_erro} com problema.</p>
      <p className="mt-1">A planilha não traz curso nem horário: faça a matrícula na ficha de cada aluno.</p>
      <div className="mt-4 flex gap-3"><Link href="/alunos" className={botao}>Ver alunos</Link><button onClick={cancelar} className={botao}>Nova importação</button></div>
    </div>
  );
  return (
    <div className="space-y-4 rounded-2xl bg-lilas p-6 text-noite">
      {!linhas.length && <label className="block font-semibold">Arquivo Excel<input type="file" accept=".xlsx,.xls,.xltx" onChange={(e) => escolher(e.target.files?.[0])} className={caixa} /></label>}
      {!!linhas.length && !previa && <>
        <p>{linhas.length} linhas em {arquivo}. Confira a correspondência das colunas.</p>
        <label className="block font-semibold">Plataforma de origem *<input value={origem} onChange={(e) => setOrigem(e.target.value)} className={caixa} /></label>
        <div className="grid gap-3 md:grid-cols-2">{Object.entries(CAMPOS).map(([campo, [rotulo]]) => (
          <label key={campo} className="block font-semibold">{rotulo}
            <select value={mapa[campo]} onChange={(e) => setMapa({ ...mapa, [campo]: e.target.value })} className={caixa}>
              <option value="">Não importar</option>{colunas.map((c) => <option key={c}>{c}</option>)}
            </select>
            <small className="block truncate font-normal">Ex.: {linhas[0][mapa[campo]] || "—"}</small>
          </label>))}</div>
        <button disabled={ocupado || !origem.trim() || !mapa.nome} onClick={() => tentar(async () => setPrevia(await analisar({ linhas, mapa })))} className={botao}>{ocupado ? "Analisando…" : "Analisar"}</button>
      </>}
      {previa && <>
        <p className="font-semibold">{total("novo")} serão importados · {total("existe")} já existem · {total("erro")} com problema</p>
        <div className="max-h-96 overflow-auto"><table className="w-full text-left text-sm">
          <thead><tr><th>Linha</th><th>Nome</th><th>Resultado</th></tr></thead>
          <tbody>{previa.map((l) => <tr key={l.numero} className="border-t border-noite/10"><td>{l.numero}</td><td>{l.nome || "—"}</td><td>{ROTULO[l.status]}{l.motivo && `: ${l.motivo}`}</td></tr>)}</tbody>
        </table></div>
        <button disabled={ocupado || !total("novo")} onClick={() => tentar(async () => setFim(await importar({ linhas, mapa }, origem, arquivo)))} className={botao}>{ocupado ? "Importando…" : `Confirmar importação (${total("novo")})`}</button>
        <button onClick={() => setPrevia(undefined)} className="link ml-3 underline">Ajustar colunas</button>
      </>}
      {(erro || fim?.erro) && <p role="alert" className="text-red-700">{erro || fim?.erro}</p>}
      {!!linhas.length && <button onClick={cancelar} className="link block underline">Cancelar importação</button>}
    </div>
  );
}
