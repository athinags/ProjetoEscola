import { notFound } from "next/navigation";
import { criarSupabaseAdmin } from "@/lib/supabase-admin";
import { Formulario } from "@/features/funcionarios/Formulario";
import { exigirNivel } from "@/lib/sessao";
import { MINIMO } from "@/lib/permissoes";

export default async function Pagina({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await exigirNivel(MINIMO.gerirFuncionarios);
  let inicial: Record<string, string> = {};
  let temAcesso = false;
  if (id !== "novo") {
    const admin = criarSupabaseAdmin();
    temAcesso = !!(admin && (await admin.from("perfis").select("id").eq("funcionario_id", id).maybeSingle()).data);
    const { data } = await supabase.from("funcionarios").select("*").eq("id", id).single();
    if (!data) notFound();
    inicial = Object.fromEntries(Object.entries(data).map(([k, v]) => [k, String(v ?? "")]));
  }
  return (<><h1 className="mb-4 text-center text-2xl font-bold">{id === "novo" ? "Novo funcionário" : "Dados do funcionário"}</h1>
    <Formulario id={id} inicial={inicial} temAcesso={temAcesso} /></>);
}
