import { PaginaLista, type Busca } from "@/features/cadastros/Paginas";
export default function Pagina({ searchParams }: { searchParams: Busca }) {
  return <PaginaLista tipo="cursos" base="/cursos" titulo="Cursos" busca={searchParams} />;
}
