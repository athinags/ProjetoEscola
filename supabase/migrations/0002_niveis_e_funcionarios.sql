create function nivel_atual() returns int language sql stable security definer set search_path = '' as $$
  select coalesce((select case papel when 'administrador' then 4 when 'funcionario' then 3
    when 'professor' then 2 else 1 end from public.perfis where id = auth.uid() and ativo), 0)
$$;
create table funcionarios (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  cpf text unique check (cpf ~ '^\d{11}$'),
  email text not null unique,
  telefone text not null default '',
  cargo text not null,
  ativo boolean not null default true,
  criado_em timestamptz not null default now()
);
alter table funcionarios enable row level security;
revoke all on funcionarios from anon;
grant select, insert, update, delete on funcionarios to authenticated;
create policy "somente administradores" on funcionarios for all to authenticated
  using ((select nivel_atual()) >= 4) with check ((select nivel_atual()) >= 4);
