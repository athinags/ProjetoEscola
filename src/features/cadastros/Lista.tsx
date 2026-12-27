import Link from "next/link";
import { EsperaLink } from "@/components/Espera";

export type Item = { id: string; nome: string; ativo: boolean; detalhe?: string };
export const AVISOS: Record<string, string> = { salvo: "Cadastro salvo.", excluido: "Cadastro excluído.", falha: "Não foi possível excluir. Se houver dados vinculados, marque como Inativo." };
export function Lista({ itens, base }: { itens: Item[]; base: string }) {
  if (!itens.length) return <p className="mt-4 rounded-2xl bg-lilas p-6 text-noite">Nada cadastrado ou encontrado.</p>;
  return <ul className="mt-4 space-y-2">{itens.map((i) => (
    <li key={i.id} className="flex items-center gap-3 rounded-2xl bg-lilas p-3 text-noite">
      <span className="flex-1 font-semibold">{i.nome}<small className="block font-normal">{i.detalhe}</small></span>
      <span className={`rounded-full px-3 py-1 text-sm ${i.ativo ? "bg-green-200" : "bg-gray-300"}`}>{i.ativo ? "Ativo" : "Inativo"}</span>
      <Link href={`${base}/${i.id}`} className="botao rounded-full border border-noite/30 px-4 py-1">Abrir<EsperaLink /></Link>
    </li>))}</ul>;
}
