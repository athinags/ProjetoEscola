import { PaginaCadastro } from "@/features/cadastros/Paginas";
export default async function Pagina({ params }: { params: Promise<{ id: string }> }) {
  return <PaginaCadastro tipo="salas" id={(await params).id} voltar="/configuracoes" />;
}
