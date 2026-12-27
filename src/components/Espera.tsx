"use client";
import { useLinkStatus } from "next/link";
import { useFormStatus } from "react-dom";

const Giro = () => <span role="status" aria-label="Carregando" className="ml-2 inline-block size-4 animate-spin rounded-full border-2 border-current border-t-transparent align-middle" />;
/** Colocar dentro de um <Link>: gira enquanto a página de destino carrega. */
export function EsperaLink() { return useLinkStatus().pending ? <Giro /> : null; }
export function BotaoEnviar({ children, className }: { children: React.ReactNode; className: string }) {
  const { pending } = useFormStatus();
  return <button disabled={pending} className={`botao ${className} disabled:opacity-70`}>{children}{pending && <Giro />}</button>;
}
