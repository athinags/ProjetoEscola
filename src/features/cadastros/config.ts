export type Campo = { nome: string; rotulo: string; tipo?: "numero" | "area" | "sim" | "data" | "cpf"; obrigatorio?: boolean };
type Entidade = { titulo: string; editar: number; campos: Campo[] };
const nome: Campo = { nome: "nome", rotulo: "Nome", obrigatorio: true };
/** Cursos, turmas e salas compartilham o mesmo formulário e a mesma ação de salvar. */
export const ENTIDADES = {
  cursos: { titulo: "curso", editar: 3, campos: [nome,
    { nome: "descricao", rotulo: "Descrição", tipo: "area" }, { nome: "modulos", rotulo: "Módulos (ex.: Windows, Word)" },
    { nome: "carga_horaria", rotulo: "Carga horária (horas)", tipo: "numero" }, { nome: "duracao_meses", rotulo: "Duração (meses)", tipo: "numero" },
    { nome: "capacidade", rotulo: "Limite de alunos", tipo: "numero" }] },
  alunos: { titulo: "aluno", editar: 3, campos: [{ nome: "nome", rotulo: "Nome completo", obrigatorio: true },
    { nome: "cpf", rotulo: "CPF", tipo: "cpf" }, { nome: "nascimento", rotulo: "Data de nascimento", tipo: "data" },
    { nome: "telefone", rotulo: "Telefone" }, { nome: "email", rotulo: "E-mail" },
    { nome: "responsavel_nome", rotulo: "Responsável (se menor)" }, { nome: "responsavel_telefone", rotulo: "Telefone do responsável" },
    { nome: "rg", rotulo: "RG" }, { nome: "cep", rotulo: "CEP" }, { nome: "endereco", rotulo: "Endereço" }, { nome: "bairro", rotulo: "Bairro" }, { nome: "cidade", rotulo: "Cidade" }, { nome: "uf", rotulo: "Estado" }, { nome: "escola", rotulo: "Escola" }, { nome: "nome_mae", rotulo: "Nome da mãe" }, { nome: "nome_pai", rotulo: "Nome do pai" }, { nome: "responsavel_cpf", rotulo: "CPF do responsável", tipo: "cpf" }, { nome: "aceita_whatsapp", rotulo: "Aceita WhatsApp", tipo: "sim" }, { nome: "observacoes", rotulo: "Observações", tipo: "area" }] },
  salas: { titulo: "sala", editar: 4, campos: [nome,
    { nome: "capacidade", rotulo: "Capacidade (pessoas)", tipo: "numero", obrigatorio: true },
    { nome: "computadores", rotulo: "Computadores", tipo: "numero" },
    { nome: "compartilhada", rotulo: "Permite cursos diferentes no mesmo horário", tipo: "sim" }] },
} satisfies Record<string, Entidade>;
export type Tipo = keyof typeof ENTIDADES;
