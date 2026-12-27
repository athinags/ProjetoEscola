create table cursos (
  id uuid primary key default gen_random_uuid(), nome text not null unique,
  descricao text not null default '', modulos text not null default '',
  carga_horaria int check (carga_horaria >= 0), duracao_meses int check (duracao_meses >= 0),
  capacidade int check (capacidade >= 0), ativo boolean not null default true
);
create table turmas (
  id uuid primary key default gen_random_uuid(), curso_id uuid not null references cursos on delete restrict,
  nome text not null, ativo boolean not null default true, unique (curso_id, nome)
);
create table salas (
  id uuid primary key default gen_random_uuid(), nome text not null unique,
  capacidade int not null check (capacidade > 0), computadores int check (computadores >= 0),
  compartilhada boolean not null default false, ativo boolean not null default true
);
do $$
declare t text; editar int;
begin
  foreach t in array array['cursos','turmas','salas'] loop
    editar := case t when 'salas' then 4 else 3 end;
    execute format('alter table %I enable row level security', t);
    execute format('revoke all on %I from anon', t);
    execute format('grant select, insert, update, delete on %I to authenticated', t);
    execute format('create policy ver on %I for select to authenticated using ((select nivel_atual()) >= 1)', t);
    execute format('create policy criar on %I for insert to authenticated with check ((select nivel_atual()) >= %s)', t, editar);
    execute format('create policy editar on %I for update to authenticated using ((select nivel_atual()) >= %s)', t, editar);
    execute format('create policy excluir on %I for delete to authenticated using ((select nivel_atual()) >= 4)', t);
  end loop;
end $$;
insert into salas (nome, capacidade, computadores, compartilhada) values ('Laboratório de informática', 9, 9, true);
insert into cursos (nome, modulos) values ('Informática', 'Windows, Word, Excel, PowerPoint'), ('Inglês', '');
