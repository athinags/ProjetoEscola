import { DoorOpen, BookOpen, BookUser, CalendarDays, FileText, House, IdCard, Settings } from "lucide-react";
export const MENU: { href: string; nome: string; icone: typeof House; minimo?: number }[] = [
  { href: "/inicio", nome: "Início", icone: House },
  { href: "/funcionarios", nome: "Funcionários", minimo: 4, icone: IdCard },
  { href: "/alunos", nome: "Alunos", icone: BookUser },
  { href: "/cursos", nome: "Cursos", icone: BookOpen },
  { href: "/horarios", nome: "Horários", icone: CalendarDays },
  { href: "/gabaritos", nome: "Gabaritos", icone: FileText },
  { href: "/salas", nome: "Salas", minimo: 4, icone: DoorOpen },
  { href: "/configuracoes", nome: "Configurações", icone: Settings },
];
export const menuDo = (nivel: number) => MENU.filter((m) => nivel >= (m.minimo ?? 1));
