-- ============================================================================
-- DESKCOMMCRM | SAAS MOÇAMBIQUE — EXTENSÃO DE TABELAS PARA SUPABASE (POSTGRES)
-- ============================================================================
-- Objetivo:
--   Adicionar as estruturas necessárias para operar o DeskcommCRM como SaaS
--   em Moçambique (MZN, NUIT, faturas com IVA 16% e reconciliação de
--   Mobile Money: M-Pesa, e-Mola e mKesh) sobre o schema existente.
--
-- Segurança:
--   - Script 100% idempotente (pode ser executado mais de uma vez sem erro).
--   - Respeita o isolamento multi-tenant com Row-Level Security (RLS).
--   - Requer que as tabelas base `public.organizations`, `public.cobranca_planos`
--     e `public.cobranca_assinaturas` já existam no seu projeto Supabase.
-- ============================================================================

-- 1. Alargar moeda para suportar Metical Moçambicano (MZN) em `cobranca_planos`
alter table public.cobranca_planos
  drop constraint if exists cobranca_planos_moeda_check;

alter table public.cobranca_planos
  add constraint cobranca_planos_moeda_check
  check (moeda = any (array['BRL'::text, 'USD'::text, 'EUR'::text, 'MZN'::text]));

-- 2. Alargar provedores em `cobranca_assinaturas` para suportar gateways de MZ
alter table public.cobranca_assinaturas
  drop constraint if exists cobranca_assinaturas_provedor_check;

alter table public.cobranca_assinaturas
  add constraint cobranca_assinaturas_provedor_check
  check (provedor in ('stripe', 'asaas', 'efi', 'paysuite', 'netshop', 'mpesa', 'emola', 'mkesh'));

-- 3. Tabela de Dados Fiscais das Organizações em Moçambique (NUIT & Contacto +258)
create table if not exists public.organizacoes_dados_fiscais_mz (
  organization_id uuid primary key references public.organizations(id) on delete cascade,
  nuit text not null check (nuit ~ '^[0-9]{9}$'),
  razao_social text not null check (char_length(razao_social) between 2 and 160),
  provincia text not null check (
    provincia in (
      'Maputo Cidade', 'Maputo Província', 'Gaza', 'Inhambane',
      'Sofala', 'Manica', 'Tete', 'Zambézia', 'Nampula',
      'Cabo Delgado', 'Niassa'
    )
  ),
  endereco text,
  telefone_financeiro text not null check (telefone_financeiro ~ '^\+258(8[2-7]|2[1-9])[0-9]{7}$'),
  email_faturacao text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.organizacoes_dados_fiscais_mz is
  'Dados fiscais e de faturação das empresas clientes em Moçambique (NUIT de 9 dígitos, Província e contacto +258).';

alter table public.organizacoes_dados_fiscais_mz enable row level security;
revoke all on public.organizacoes_dados_fiscais_mz from anon, authenticated;
grant select, insert, update, delete on public.organizacoes_dados_fiscais_mz to service_role;
grant select on public.organizacoes_dados_fiscais_mz to authenticated;

drop policy if exists organizacoes_dados_fiscais_mz_select_org on public.organizacoes_dados_fiscais_mz;
create policy organizacoes_dados_fiscais_mz_select_org
  on public.organizacoes_dados_fiscais_mz
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.user_organizations uo
      where uo.organization_id = organizacoes_dados_fiscais_mz.organization_id
        and uo.user_id = (select auth.uid())
        and uo.role in ('owner', 'admin')
    )
  );

-- 4. Tabela de Faturas SaaS em MZN (com Base Tributável e IVA 16%)
create table if not exists public.cobranca_faturas_mz (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  plano_id uuid not null references public.cobranca_planos(id) on delete restrict,
  numero_fatura text not null unique,
  idempotency_key text not null unique,
  periodo_inicio date not null,
  periodo_fim date not null,
  vencimento_em timestamptz not null,
  valor_base_centavos bigint not null check (valor_base_centavos >= 0),
  taxa_iva_percentual numeric(5,2) not null default 16.00,
  valor_iva_centavos bigint not null check (valor_iva_centavos >= 0),
  valor_total_centavos bigint not null check (valor_total_centavos > 0),
  moeda text not null default 'MZN' check (moeda = 'MZN'),
  estado text not null default 'pendente' check (
    estado in ('pendente', 'em_processamento', 'paga', 'vencida', 'cancelada', 'reembolsada')
  ),
  paga_em timestamptz,
  pdf_storage_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.cobranca_faturas_mz is
  'Faturas de assinatura emitidas em Meticais (MZN) com discriminação de IVA (16%) para empresas moçambicanas.';

create index if not exists idx_cobranca_faturas_mz_org_estado
  on public.cobranca_faturas_mz (organization_id, estado, vencimento_em desc);

alter table public.cobranca_faturas_mz enable row level security;
revoke all on public.cobranca_faturas_mz from anon, authenticated;
grant select, insert, update, delete on public.cobranca_faturas_mz to service_role;
grant select on public.cobranca_faturas_mz to authenticated;

drop policy if exists cobranca_faturas_mz_select_org on public.cobranca_faturas_mz;
create policy cobranca_faturas_mz_select_org
  on public.cobranca_faturas_mz
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.user_organizations uo
      where uo.organization_id = cobranca_faturas_mz.organization_id
        and uo.user_id = (select auth.uid())
        and uo.role in ('owner', 'admin')
    )
  );

-- 5. Tabela de Movimentos e Reconciliação Mobile Money (M-Pesa, e-Mola, mKesh)
create table if not exists public.cobranca_movimentos_mz (
  id uuid primary key default gen_random_uuid(),
  fatura_id uuid not null references public.cobranca_faturas_mz(id) on delete restrict,
  organization_id uuid not null references public.organizations(id) on delete cascade,
  provedor text not null check (provedor in ('paysuite', 'netshop', 'mpesa', 'emola', 'mkesh')),
  metodo_pagamento text not null check (metodo_pagamento in ('mpesa', 'emola', 'mkesh', 'ponto24', 'cartao')),
  msisdn_cliente text check (msisdn_cliente is null or msisdn_cliente ~ '^\+258(8[2-7])[0-9]{7}$'),
  transaction_ref text not null,
  operadora_tx_id text,
  webhook_evento_id text unique,
  valor_bruto_centavos bigint not null check (valor_bruto_centavos > 0),
  taxa_gateway_centavos bigint not null default 0 check (taxa_gateway_centavos >= 0),
  valor_liquido_centavos bigint not null check (valor_liquido_centavos >= 0),
  moeda text not null default 'MZN' check (moeda = 'MZN'),
  estado text not null default 'iniciado' check (
    estado in ('iniciado', 'aguardando_pin', 'confirmado', 'falhado', 'expirado', 'estornado')
  ),
  reconciliado boolean not null default false,
  reconciliado_em timestamptz,
  payload_resumo jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (provedor, transaction_ref)
);

comment on table public.cobranca_movimentos_mz is
  'Livro-razão de transações Mobile Money (M-Pesa, e-Mola, mKesh) com idempotência de webhooks e reconciliação financeira.';

create index if not exists idx_cobranca_movimentos_mz_fatura
  on public.cobranca_movimentos_mz (fatura_id, estado);

create index if not exists idx_cobranca_movimentos_mz_reconciliacao
  on public.cobranca_movimentos_mz (reconciliado, created_at desc)
  where estado = 'confirmado';

alter table public.cobranca_movimentos_mz enable row level security;
revoke all on public.cobranca_movimentos_mz from anon, authenticated;
grant select, insert, update, delete on public.cobranca_movimentos_mz to service_role;
grant select on public.cobranca_movimentos_mz to authenticated;

drop policy if exists cobranca_movimentos_mz_select_org on public.cobranca_movimentos_mz;
create policy cobranca_movimentos_mz_select_org
  on public.cobranca_movimentos_mz
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.user_organizations uo
      where uo.organization_id = cobranca_movimentos_mz.organization_id
        and uo.user_id = (select auth.uid())
        and uo.role in ('owner', 'admin')
    )
  );
