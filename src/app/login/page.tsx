"use client";
import { useActionState } from "react";
import { entrar } from "@/features/auth/acoes";

const campo = "mt-1 w-full rounded-xl bg-campo px-3 py-3 text-noite";
export default function Login() {
  const [{ erro, email }, acao, enviando] = useActionState(entrar, { erro: "", email: "" });
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden p-4">
      <div aria-hidden className="planeta absolute top-2/3 size-[900px]" />
      <p className="relative tracking-widest text-destaque">GESTÃO ADMINISTRATIVA</p>
      <h1 className="relative mb-6 text-3xl font-bold">ÓRBITA ACADEMY</h1>
      <form action={acao} className="relative w-full max-w-sm space-y-4 rounded-2xl bg-cartao p-6">
        <h2 className="text-center text-xl font-semibold">Login</h2>
        <label className="block">E-mail<input name="email" defaultValue={email} type="email" autoComplete="email" required className={campo} /></label>
        <label className="block">Senha<input name="senha" type="password" autoComplete="current-password" required className={campo} /></label>
        {erro && <p role="alert" className="text-rose-300">{erro}</p>}
        <button disabled={enviando} className="botao mt-4 w-full rounded-xl bg-destaque py-3 font-semibold text-noite disabled:opacity-60">
          {enviando ? "Entrando…" : "Entrar"}
        </button>
      </form>
    </main>
  );
}
