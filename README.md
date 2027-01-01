# Órbita Academy
Gestão de escola de cursos presenciais. **Etapas 1 a 3:** login, navegação, níveis de acesso, funcionários, cursos, turmas e salas (migration 0004).
Stack: Next.js 16, TypeScript, Tailwind 4, Supabase (Auth e PostgreSQL com RLS).

## Instalação (Node 22.18+)
1. `npm install`
2. Crie um projeto no Supabase e copie `.env.example` para `.env.local` com a URL e a chave publicável.
3. No SQL Editor, execute `supabase/migrations/0001_perfis.sql` (ou `npx supabase link` e `npx supabase db push`).
4. Em Authentication, desative o cadastro público e crie o primeiro usuário.
5. Libere-o como administrador:
   `update perfis set ativo = true, papel = 'administrador', nome = 'Ana' where id = (select id from auth.users where email = 'SEU_EMAIL');`
6. `npm run dev` e abra http://localhost:3000. Testes: `npm test`.

## Pastas
`src/app` páginas · `src/features` regras por módulo · `src/components` interface · `src/lib` integrações · `supabase/migrations` banco.

## Decisões
Sessão em cookies; `proxy.ts` protege as rotas, o layout confere de novo e o banco usa RLS. Usuário novo começa bloqueado.

## Níveis de acesso
4 `administrador` (tudo, inclusive funcionários e exclusões) · 3 `funcionario` (alunos e cursos) · 2 `professor` (horários e reservas) · 1 `monitor` (consultas e gabaritos). Cada nível inclui os de baixo.
Para mudar o nível de uma conta: `update perfis set papel = 'monitor', ativo = true where id = (select id from auth.users where email = '...');`
Atualizando da etapa 1: execute só `0002_niveis_e_funcionarios.sql`.

Criar acessos pela tela exige `SUPABASE_SECRET_KEY` no `.env.local` (nunca com prefixo NEXT_PUBLIC). Execute também `0003_acesso_de_funcionarios.sql`.

**Etapa 4:** alunos e matrículas por dia e horário (sem turmas), com vagas limitadas pelo laboratório. Execute `0005_alunos_e_matriculas.sql`.

**Etapa 5:** importação de alunos por Excel (SheetJS, instalado de cdn.sheetjs.com). Execute `0006_importacao.sql`.
