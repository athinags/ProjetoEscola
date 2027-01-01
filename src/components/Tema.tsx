"use client";
import { useState } from "react";

export function Tema({ inicial }: { inicial: "claro" | "escuro" }) {
  const [tema, setTema] = useState(inicial);
  const escuro = tema === "escuro";
  function alternar() {
    const novo = escuro ? "claro" : "escuro";
    setTema(novo);
    document.documentElement.dataset.tema = novo;
    document.cookie = `tema=${novo}; path=/; max-age=31536000; samesite=lax`;
  }
  return (
    <button role="switch" aria-checked={escuro} aria-label="Modo escuro" onClick={alternar}
      className="fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-full border border-destaque bg-cartao px-3 py-2 text-sm text-lilas shadow-lg">
      <span aria-hidden className={`flex h-5 w-9 rounded-full p-0.5 ${escuro ? "justify-end bg-indigo-400" : "justify-start bg-gray-400"}`}><span className="size-4 rounded-full bg-white" /></span>
      Modo escuro
    </button>
  );
}
