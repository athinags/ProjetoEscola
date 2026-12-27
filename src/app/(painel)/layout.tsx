import { BotaoEnviar } from "@/components/Espera";
import { Sidebar } from "@/components/Sidebar";
import { sair } from "@/features/auth/acoes";
import { obterSessao } from "@/lib/sessao";

export default async function Painel({ children }: { children: React.ReactNode }) {
  const { nome, nivel } = await obterSessao();
  const bloqueado = nivel === 0;
  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex items-center justify-between gap-2 p-4">
        <strong className="text-lg">Órbita Academy</strong>
        <form action={sair} className="flex items-center gap-3 text-sm">
          <span>{nome}</span>
          <BotaoEnviar className="rounded-full border border-white/20 bg-cartao px-5 py-2">Sair</BotaoEnviar>
        </form>
      </header>
      {bloqueado ? <p role="alert" className="p-6">Seu acesso não está ativo. Fale com um administrador.</p> : (
        <div className="flex flex-1"><Sidebar nivel={nivel} /><main className="min-w-0 flex-1 p-4 md:p-8">{children}</main></div>
      )}
    </div>
  );
}
