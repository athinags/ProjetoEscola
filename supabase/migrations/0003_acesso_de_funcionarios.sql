alter table perfis add column funcionario_id uuid unique references funcionarios on delete set null;
grant select, insert, update on perfis, funcionarios to service_role;

-- Inativar ou excluir um funcionário também bloqueia o acesso dele.
create function sincronizar_acesso() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'DELETE' then
    update public.perfis set ativo = false where funcionario_id = old.id;
    return old;
  end if;
  if new.ativo is distinct from old.ativo then
    update public.perfis set ativo = new.ativo where funcionario_id = new.id;
  end if;
  return new;
end $$;
create trigger acesso_do_funcionario before update or delete on funcionarios
  for each row execute function sincronizar_acesso();
