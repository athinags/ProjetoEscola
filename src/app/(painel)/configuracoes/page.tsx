import { BotaoEnviar } from "@/components/Espera";
import { mudarSenha, mudarTema } from "@/features/config/acoes";

export default async function Pagina({ searchParams }: { searchParams: Promise<{ ok?: string }> }) {
  const { ok } = await searchParams;
  const botao = "rounded-full bg-cartao px-5 py-2 text-lilas";
  return (
    <div className="mx-auto max-w-xl space-y-4">
      <h1 className="text-center text-2xl font-bold">Configurações</h1>
      {ok && <p role="status" className="rounded-xl bg-cartao p-3">{ok === "senha" ? "Senha alterada." : "Não foi possível alterar. Use uma senha nova com ao menos 8 caracteres."}</p>}
      <section className="rounded-2xl bg-lilas p-6 text-noite"><h2 className="mb-3 font-semibold">Aparência</h2>
        <div className="flex gap-3">{(["escuro", "claro"] as const).map((t) => <form key={t} action={mudarTema.bind(null, t)}><BotaoEnviar className={botao}>Modo {t}</BotaoEnviar></form>)}</div>
      </section>
      <form action={mudarSenha} className="space-y-3 rounded-2xl bg-lilas p-6 text-noite">
        <label className="block font-semibold">Nova senha<input name="senha" type="password" minLength={8} required autoComplete="new-password" className="mt-1 w-full rounded-xl bg-campo px-3 py-2" /></label>
        <BotaoEnviar className={botao}>Alterar senha</BotaoEnviar>
      </form>
    </div>
  );
}
