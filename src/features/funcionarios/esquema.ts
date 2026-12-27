import { z } from "zod";
export const CARGOS = ["Administrador", "Funcionário", "Professor", "Monitor"] as const;
export const acesso = z.object({
  senha: z.string().min(8, "A senha provisória deve ter ao menos 8 caracteres."),
  papel: z.enum(["administrador", "funcionario", "professor", "monitor"]),
});
export const esquema = z.object({
  nome: z.string().trim().min(3, "Informe o nome completo."),
  cpf: z.string().transform((v) => v.replace(/\D/g, ""))
    .refine((v) => !v || v.length === 11, "O CPF deve ter 11 números.").transform((v) => v || null),
  email: z.email("Informe um e-mail válido."),
  telefone: z.string().trim(),
  cargo: z.enum(CARGOS, "Escolha o cargo."),
  ativo: z.enum(["true", "false"]).transform((v) => v === "true"),
});
