alter table alunos
  add codigo_externo text unique, add rg text not null default '', add cep text not null default '',
  add endereco text not null default '', add bairro text not null default '', add cidade text not null default '',
  add uf text not null default '', add escola text not null default '', add nome_mae text not null default '',
  add nome_pai text not null default '', add responsavel_cpf text check (responsavel_cpf ~ '^\d{11}$'),
  add aceita_whatsapp boolean not null default false;
create table importacoes (
  id uuid primary key default gen_random_uuid(), origem text not null, arquivo text not null,
  importados int not null, ignorados int not null, com_erro int not null,
  autor uuid not null default auth.uid(), criado_em timestamptz not null default now()
);
alter table importacoes enable row level security;
revoke all on importacoes from anon;
grant select, insert on importacoes to authenticated;
create policy ver on importacoes for select to authenticated using ((select nivel_atual()) >= 3);
create policy criar on importacoes for insert to authenticated with check ((select nivel_atual()) >= 3);

-- Alunos e histórico gravados juntos: ou tudo, ou nada. O RLS continua valendo.
create function importar_alunos(lista jsonb, origem text, arquivo text, ignorados int, com_erro int)
returns void language plpgsql security invoker set search_path = '' as $$
declare cols constant text := 'codigo_externo,nome,nascimento,cpf,rg,telefone,email,cep,endereco,bairro,cidade,uf,escola,nome_mae,nome_pai,responsavel_nome,responsavel_cpf,responsavel_telefone,aceita_whatsapp,ativo';
begin
  execute format('insert into public.alunos (%s) select %s from jsonb_populate_recordset(null::public.alunos, $1)', cols, cols) using lista;
  insert into public.importacoes (origem, arquivo, importados, ignorados, com_erro)
  values (origem, arquivo, jsonb_array_length(lista), ignorados, com_erro);
end $$;
