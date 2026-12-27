import Link from "next/link";
import { EsperaLink } from "@/components/Espera";
import { menuDo } from "@/components/menu";
import { obterSessao } from "@/lib/sessao";

// Distribui os ícones na metade da frente do anel (x%, y%, escala: menor nas pontas).
function posicao(i: number, total: number) {
  const x = 8 + (84 * i) / (total - 1); // espaçamento horizontal igual, para não sobrepor
  const altura = Math.sqrt(Math.max(0, 1 - ((x - 50) / 42) ** 2));
  return [x, 40 + 18 * altura, 0.7 + 0.3 * altura];
}
const ANEL = "pointer-events-none absolute inset-0 hidden size-full fill-none stroke-destaque md:block";
export default async function Inicio() {
  const itens = menuDo((await obterSessao()).nivel).slice(1);
  return (
    <section className="text-center">
      <h1 className="text-3xl font-bold">Bem-vindo(a)!</h1>
      <p className="text-destaque">O que você quer fazer hoje?</p>
      <div className="relative mx-auto mt-8 max-w-4xl md:h-[30rem]">
        {/* Anel completo atrás do planeta; só a metade da frente é redesenhada por cima. */}
        <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className={ANEL}>
          <ellipse cx="50" cy="40" rx="42" ry="18" strokeWidth="3" strokeOpacity="0.35" vectorEffect="non-scaling-stroke" />
        </svg>
        <div aria-hidden className="planeta absolute left-1/2 top-0 hidden size-96 -translate-x-1/2 md:block" />
        <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className={ANEL}>
          <path d="M 8 40 A 42 18 0 0 0 92 40" strokeWidth="4" vectorEffect="non-scaling-stroke" />
        </svg>
        <ul className="grid grid-cols-2 gap-4 md:block">
          {itens.map(({ href, nome, icone: Icone }, i) => (
            <li key={href} style={{ left: `${posicao(i, itens.length)[0]}%`, top: `${posicao(i, itens.length)[1]}%` }} className="md:absolute md:-translate-x-1/2 md:-translate-y-7 md:hover:z-10">
              <Link href={href} style={{ "--e": posicao(i, itens.length)[2] } as React.CSSProperties}
                className="group flex flex-col items-center gap-1 transition-[scale] motion-reduce:transition-none md:scale-(--e) md:hover:scale-110 md:focus-visible:scale-110">
                <span className="rounded-full border border-destaque bg-cartao p-4 group-hover:bg-destaque group-hover:text-noite"><Icone /></span>
                <span className="rounded-full border border-destaque/60 bg-noite px-3 text-sm">{nome}<EsperaLink /></span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
