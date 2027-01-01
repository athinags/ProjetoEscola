/** campo do sistema: [rótulo, nomes de coluna reconhecidos, em ordem de preferência] */
export const CAMPOS: Record<string, [string, ...string[]]> = {
  codigo_externo: ["Código de origem", "codigo"], nome: ["Nome completo *", "nome", "aluno"],
  nascimento: ["Nascimento", "nascimento", "data nascimento"], cpf: ["CPF", "cpf"], rg: ["RG", "rg"],
  telefone: ["Telefone", "tel celular", "celular", "tel res", "telefone"], email: ["E-mail", "email", "e mail"],
  cep: ["CEP", "cep"], endereco: ["Endereço", "endereco"], bairro: ["Bairro", "bairro"], cidade: ["Cidade", "cidade"], uf: ["Estado", "estado", "uf"],
  escola: ["Escola", "escola"], nome_mae: ["Nome da mãe", "nome mae"], nome_pai: ["Nome do pai", "nome pai"],
  responsavel_nome: ["Responsável", "resp pgto", "responsavel"], responsavel_cpf: ["CPF do responsável", "cpf resp"],
  responsavel_telefone: ["Telefone do responsável", "tel resp"], aceita_whatsapp: ["Aceita WhatsApp", "aceita whats"], ativo: ["Situação", "situacao"],
};
export const limpar = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
export type Mapa = Record<string, string>;
export type Aluno = Record<string, string | boolean | null> & { nome: string };
export type Linha = { numero: number; dados: Aluno; erros: string[]; status: "novo" | "existe" | "erro"; motivo: string };

export function mapear(colunas: string[]): Mapa {
  return Object.fromEntries(Object.entries(CAMPOS).map(([campo, [, ...nomes]]) =>
    [campo, nomes.map((n) => colunas.find((c) => limpar(c) === n)).find(Boolean) ?? ""]));
}
function data(v: string) {
  if (!v) return null;
  const m = v.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  const iso = m ? `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}` : v;
  const d = new Date(`${iso}T00:00:00Z`);
  return !isNaN(+d) && d.toISOString().startsWith(iso) ? iso : undefined;
}
export function converter(linha: Record<string, string>, mapa: Mapa): { dados: Aluno; erros: string[] } {
  const v = (c: string) => String(linha[mapa[c]] ?? "").trim();
  const dados = Object.fromEntries(Object.keys(CAMPOS).map((c) => [c, v(c)])) as unknown as Aluno;
  const erros: string[] = [];
  if (dados.nome.length < 3) erros.push("sem nome");
  for (const c of ["cpf", "responsavel_cpf"]) {
    const n = v(c).replace(/\D/g, "");
    if (n && n.length !== 11) erros.push(`${CAMPOS[c][0]} sem 11 números`);
    dados[c] = n || null;
  }
  const d = data(v("nascimento"));
  if (d === undefined) erros.push("nascimento inválido");
  dados.nascimento = d ?? null;
  dados.codigo_externo = v("codigo_externo") || null;
  dados.aceita_whatsapp = limpar(v("aceita_whatsapp")) === "sim";
  dados.ativo = !limpar(v("ativo")).startsWith("inativ");
  return { dados, erros };
}
export type Existente = { nome: string; nascimento: string | null; cpf: string | null; codigo_externo: string | null };
const chaves = (a: Existente) => [
  a.codigo_externo && `código|${a.codigo_externo}`, a.cpf && `CPF|${a.cpf}`,
  a.nascimento && `nome e nascimento|${limpar(a.nome)}|${a.nascimento}`,
].filter(Boolean) as string[];

/** Nunca sobrescreve: o que coincide com o banco ou com uma linha anterior fica de fora. */
export function classificar(linhas: Record<string, string>[], mapa: Mapa, existentes: Existente[]): Linha[] {
  const vistas = new Set(existentes.flatMap(chaves));
  return linhas.map((l, i) => {
    const { dados, erros } = converter(l, mapa);
    const base = { numero: i + 2, dados, erros };
    if (erros.length) return { ...base, status: "erro", motivo: erros.join(", ") };
    const minhas = chaves(dados as unknown as Existente);
    const igual = minhas.find((k) => vistas.has(k));
    if (igual) return { ...base, status: "existe", motivo: `mesmo ${igual.split("|")[0]}` };
    minhas.forEach((k) => vistas.add(k));
    return { ...base, status: "novo", motivo: "" };
  });
}
