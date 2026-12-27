create type papel as enum ('administrador','funcionario','professor','monitor');
create table perfis (
  id uuid primary key references auth.users on delete cascade,
  nome text not null,
  papel papel not null default 'funcionario',
  ativo boolean not null default false  -- um administrador precisa liberar
);
alter table perfis enable row level security;
revoke all on perfis from anon, authenticated;
grant select on perfis to authenticated;
create policy "ver o proprio perfil" on perfis for select to authenticated using (id = (select auth.uid()));

create function criar_perfil() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.perfis (id, nome) values (new.id, split_part(new.email,'@',1));
  return new;
end $$;
create trigger ao_criar_usuario after insert on auth.users for each row execute function criar_perfil();
