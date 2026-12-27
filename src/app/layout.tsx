import "./globals.css";
import { cookies } from "next/headers";
export const metadata = { title: "Órbita Academy" };
export default async function Layout({ children }: { children: React.ReactNode }) {
  const tema = (await cookies()).get("tema")?.value === "claro" ? "claro" : "escuro";
  return <html lang="pt-BR" data-tema={tema}><body>{children}</body></html>;
}
