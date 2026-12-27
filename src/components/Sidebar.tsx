"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { PanelLeft } from "lucide-react";
import { EsperaLink } from "./Espera";
import { menuDo } from "./menu";

export function Sidebar({ nivel }: { nivel: number }) {
  const atual = usePathname();
  const [aberto, setAberto] = useState(false);
  return (
    <nav aria-label="Principal" className={`flex w-16 shrink-0 flex-col items-center gap-2 border-r border-white/10 p-2 ${aberto ? "md:w-56 md:items-stretch" : ""}`}>
      <button onClick={() => setAberto(!aberto)} aria-label="Recolher ou expandir menu" aria-expanded={aberto} className="item-menu hidden size-11 items-center justify-center rounded-full md:flex"><PanelLeft size={20} /></button>
      {menuDo(nivel).map(({ href, nome, icone: Icone }) => (
        <Link key={href} href={href} title={nome} aria-label={nome} aria-current={atual.startsWith(href) ? "page" : undefined}
          className={`item-menu relative flex items-center gap-3 rounded-full ${atual.startsWith(href) ? "font-semibold" : ""}`}>
          <span className={`bolha flex size-11 shrink-0 items-center justify-center rounded-full border border-destaque/50 ${atual.startsWith(href) ? "bg-destaque text-noite" : ""}`}><Icone size={20} /></span>
          {aberto && <span className="hidden pr-4 md:inline">{nome}</span>}
          <span className="absolute -right-1 -top-1"><EsperaLink /></span>
        </Link>
      ))}
    </nav>
  );
}
