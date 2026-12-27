drop table turmas;
create table alunos (
  id uuid primary key default gen_random_uuid(), nome text not null,
  cpf text unique check (cpf ~ '^\d{11}$'), nascimento date,
  telefone text not null default '', email text not null default '',
  responsavel_nome text not null default '', responsavel_telefone text not null default '',
  observacoes text not null default '', ativo boolean not null default true
);
create table matriculas (
  id uuid primary key default gen_random_uuid(),
  aluno_id uuid not null references alunos on delete cascade,
  curso_id uuid not null references cursos on delete restrict,
  dia int not null check (dia between 1 and 5),
  faixa text not null check (faixa in ('9h–11h','14h–16h','16h–18h','18h–20h')),
  ativo boolean not null default true, criado_em timestamptz not null default now()
);
create unique index um_horario_por_aluno on matriculas (aluno_id, dia, faixa) where ativo;

create function limite_laboratorio() returns int language sql stable set search_path = '' as $$
  select coalesce(sum(least(capacidade, coalesce(computadores, capacidade))), 0)::int
  from public.salas where compartilhada and ativo
$$;
-- Impede lotação acima do laboratório, inclusive com duas pessoas salvando juntas.
create function conferir_lotacao(d int, f text) returns void language plpgsql security definer set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtext('lotacao' || d || f));
  if (select count(*) from public.matriculas m join public.alunos a on a.id = m.aluno_id
      where m.ativo and a.ativo and m.dia = d and m.faixa = f) > public.limite_laboratorio() then
    raise exception 'LOTADO';
  end if;
end $$;
create function ao_matricular() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.ativo then perform public.conferir_lotacao(new.dia, new.faixa); end if;
  return null;
end $$;
create trigger lotacao after insert or update on matriculas for each row execute function ao_matricular();
create function ao_reativar() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.ativo and not old.ativo then
    perform public.conferir_lotacao(dia, faixa) from public.matriculas where aluno_id = new.id and ativo;
  end if;
  return null;
end $$;
create trigger lotacao after update on alunos for each row execute function ao_reativar();

do $$
declare t text;
begin
  foreach t in array array['alunos','matriculas'] loop
    execute format('alter table %I enable row level security', t);
    execute format('revoke all on %I from anon', t);
    execute format('grant select, insert, update, delete on %I to authenticated', t);
    execute format('create policy ver on %I for select to authenticated using ((select nivel_atual()) >= 1)', t);
    execute format('create policy criar on %I for insert to authenticated with check ((select nivel_atual()) >= 3)', t);
    execute format('create policy editar on %I for update to authenticated using ((select nivel_atual()) >= 3)', t);
    execute format('create policy excluir on %I for delete to authenticated using ((select nivel_atual()) >= 4)', t);
  end loop;
end $$;
