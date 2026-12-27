import { PaginaLista, type Busca } from "@/features/cadastros/Paginas";
export default function Pagina({ searchParams }: { searchParams: Busca }) {
  return <PaginaLista tipo="alunos" base="/alunos" titulo="Alunos" busca={searchParams} />;
}
