import { PaginaCadastro } from "@/features/cadastros/Paginas";
export default async function Pagina({ params }: { params: Promise<{ id: string; turma: string }> }) {
  const { id, turma } = await params;
  return <PaginaCadastro tipo="turmas" id={turma} curso={id} voltar={`/cursos/${id}`} />;
}
