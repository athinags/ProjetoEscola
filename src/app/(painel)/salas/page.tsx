import { PaginaLista, type Busca } from "@/features/cadastros/Paginas";
export default function Pagina({ searchParams }: { searchParams: Busca }) {
  return <PaginaLista tipo="salas" base="/salas" titulo="Salas" busca={searchParams} />;
}
