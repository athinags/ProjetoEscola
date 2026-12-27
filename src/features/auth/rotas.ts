/** Regra de proteção: devolve para onde redirecionar, ou null para seguir. */
export function destino(caminho: string, logado: boolean): string | null {
  if (!logado && caminho !== "/login") return "/login";
  if (logado && caminho === "/login") return "/inicio";
  return null;
}
