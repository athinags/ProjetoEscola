import { notFound } from "next/navigation";
import { MENU } from "@/components/menu";
import { exigirNivel } from "@/lib/sessao";

export default async function EmBreve({ params }: { params: Promise<{ modulo: string }> }) {
  const { modulo } = await params;
  const item = MENU.find((m) => m.href === `/${modulo}`);
  if (!item) notFound();
  await exigirNivel(item.minimo ?? 1);
  return (<><h1 className="text-2xl font-bold">{item.nome}</h1>
    <p className="mt-4 rounded-2xl bg-lilas p-6 text-noite">Este módulo será entregue em uma próxima etapa.</p></>);
}
