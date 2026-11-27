-- Rode este script uma vez no SQL Editor do Supabase.

create table if not exists public.properties (
  id text primary key,
  data jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.settings (
  id int primary key default 1,
  data jsonb not null
);

-- Acesso só pelo servidor (service_role). Ninguém lê/escreve direto pelo navegador.
alter table public.properties enable row level security;
alter table public.settings enable row level security;

-- Bucket público para as fotos dos imóveis.
insert into storage.buckets (id, name, public)
values ('imoveis', 'imoveis', true)
on conflict (id) do nothing;
