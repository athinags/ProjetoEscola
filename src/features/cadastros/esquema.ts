import { z } from "zod";
import type { Campo } from "./config.ts";
export function montarEsquema(campos: Campo[]) {
  const forma = Object.fromEntries(campos.map((c) => {
    if (c.tipo === "sim") return [c.nome, z.string().optional().transform((v) => v === "on")];
    const texto = z.string().trim().refine((v) => !c.obrigatorio || v !== "", `Preencha: ${c.rotulo}.`);
    if (c.tipo === "data") return [c.nome, texto.transform((v) => v || null)];
    if (c.tipo === "cpf") return [c.nome, texto.transform((v) => v.replace(/\D/g, ""))
      .refine((v) => !v || v.length === 11, "O CPF deve ter 11 números.").transform((v) => v || null)];
    if (c.tipo !== "numero") return [c.nome, texto];
    return [c.nome, texto.refine((v) => /^\d{0,5}$/.test(v), `${c.rotulo}: use um número inteiro.`)
      .transform((v) => (v === "" ? null : Number(v)))];
  }));
  return z.object({ ...forma, ativo: z.enum(["true", "false"]).transform((v) => v === "true") });
}
