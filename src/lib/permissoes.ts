export type Papel = "administrador" | "funcionario" | "professor" | "monitor";
/** Cada nível pode tudo o que os níveis abaixo podem. Espelha nivel_atual() no banco. */
export const NIVEL: Record<Papel, number> = { monitor: 1, professor: 2, funcionario: 3, administrador: 4 };
export const MINIMO = {
  consultar: 1,            // alunos, cursos, quadro e gabaritos
  alterarHorarios: 2,      // horários e reservas
  editarAcademico: 3,      // alunos e cursos (e envio de gabaritos)
  gerirFuncionarios: 4,
  excluir: 4,
} as const;
export const pode = (nivel: number, acao: keyof typeof MINIMO) => nivel >= MINIMO[acao];
