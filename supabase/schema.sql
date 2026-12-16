-- Esquema V1 para VitrinaBCV (Multi-tenant, Catálogo Adaptable, Tasa BCV)
-- Ejecutar en el SQL Editor de Supabase

create extension if not exists "pgcrypto";

-- Función utilitaria para actualizar updated_at automáticamente
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1. Tabla de Comercios (Tenants)
create table if not exists public.stores (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  slug text not null unique,
  name text not null,
  category text not null default 'General',
  logo_url text,
  primary_color text not null default '#0F766E',
  whatsapp_number text not null,
  layout_mode text not null default 'grid' check (layout_mode in ('grid', 'list')),
  currency_display text not null default 'both' check (currency_display in ('usd', 'bs', 'both')),
  header_style text not null default 'clean' check (header_style in ('clean', 'tinted', 'gradient')),
  card_style text not null default 'rounded' check (card_style in ('rounded', 'minimal', 'pill')),
  banner_text text,
  plan text not null default 'free' check (plan in ('free', 'pro')),
  hide_branding boolean not null default false,
  rate_source text not null default 'bcv_usd' check (rate_source in ('bcv_usd', 'bcv_eur', 'usdt')),
  show_rate_badge boolean not null default true,
  fx_discount_percent numeric(5, 2) not null default 0 check (fx_discount_percent >= 0 and fx_discount_percent <= 90),
  bcv_override_rate numeric(12, 4),
  bcv_override_active boolean not null default false,
  payment_methods jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint stores_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$')
);

create index if not exists stores_owner_id_idx on public.stores(owner_id);
create index if not exists stores_slug_idx on public.stores(slug);

drop trigger if exists stores_set_updated_at on public.stores;
create trigger stores_set_updated_at
  before update on public.stores
  for each row execute function public.set_updated_at();

-- Seguridad: impedir que un comercio se auto-promocione a Pro u oculte marca en Free
create or replace function public.protect_store_billing_fields()
returns trigger
language plpgsql
as $$
declare
  jwt_role text := coalesce(current_setting('request.jwt.claim.role', true), '');
begin
  if jwt_role in ('anon', 'authenticated') then
    if new.plan is distinct from old.plan then
      raise exception 'Solo el administrador de la plataforma puede cambiar el plan.';
    end if;
    if new.plan = 'free' and new.hide_branding = true then
      new.hide_branding := false;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists stores_protect_billing on public.stores;
create trigger stores_protect_billing
  before update on public.stores
  for each row execute function public.protect_store_billing_fields();

-- 2. Tabla de Productos (Modelo flexible con JSONB para cualquier rubro)
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  name text not null,
  description text,
  price_usd numeric(12, 2) not null check (price_usd >= 0),
  wholesale_price_usd numeric(12, 2) check (wholesale_price_usd is null or wholesale_price_usd >= 0),
  wholesale_min_qty integer check (wholesale_min_qty is null or wholesale_min_qty >= 2),
  category text not null default 'General',
  sku text,
  image_url text,
  is_available boolean not null default true,
  attributes jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_store_id_idx on public.products(store_id);
create index if not exists products_store_available_idx on public.products(store_id, is_available);
create index if not exists products_attributes_gin_idx on public.products using gin(attributes);

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

-- Seguridad: hacer cumplir el límite de 20 productos para Plan Free en BD
create or replace function public.enforce_free_product_limit()
returns trigger
language plpgsql
as $$
declare
  store_plan text;
  current_count integer;
begin
  select plan into store_plan from public.stores where id = new.store_id;
  if store_plan = 'free' then
    select count(*) into current_count from public.products where store_id = new.store_id;
    if current_count >= 20 then
      raise exception 'Alcanzaste el límite de 20 productos del Plan Free.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists products_enforce_free_limit on public.products;
create trigger products_enforce_free_limit
  before insert on public.products
  for each row execute function public.enforce_free_product_limit();

-- 3. Tabla de Tasas BCV (Respaldo histórico diario)
create table if not exists public.exchange_rates (
  id uuid primary key default gen_random_uuid(),
  source text not null default 'bcv_auto',
  rate numeric(12, 4) not null check (rate > 0),
  effective_date date not null default current_date,
  fetched_at timestamptz not null default now()
);

create index if not exists exchange_rates_fetched_at_idx on public.exchange_rates(fetched_at desc);

-- 4. Métricas diarias ligeras por tienda (1 fila por tienda por día)
create table if not exists public.store_metrics_daily (
  store_id uuid not null references public.stores(id) on delete cascade,
  metric_date date not null default current_date,
  views integer not null default 0,
  whatsapp_clicks integer not null default 0,
  primary key (store_id, metric_date)
);

-- 5. Búsquedas sin resultados agregadas por término
create table if not exists public.store_missed_searches (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  term text not null,
  search_count integer not null default 1,
  last_searched_at timestamptz not null default now(),
  unique (store_id, term)
);

create index if not exists store_missed_searches_store_idx
  on public.store_missed_searches(store_id, search_count desc);

-- ==========================================
-- Permisos de esquema y tablas para PostgREST
-- ==========================================
grant usage on schema public to anon, authenticated;
grant select on public.stores, public.products, public.exchange_rates to anon;
grant select, insert, update, delete on public.stores, public.products to authenticated;
grant select on public.exchange_rates, public.store_metrics_daily, public.store_missed_searches to authenticated;
grant all on public.stores, public.products, public.exchange_rates, public.store_metrics_daily, public.store_missed_searches to service_role;

-- ==========================================
-- Row Level Security (RLS)
-- ==========================================
alter table public.stores enable row level security;
alter table public.products enable row level security;
alter table public.exchange_rates enable row level security;
alter table public.store_metrics_daily enable row level security;
alter table public.store_missed_searches enable row level security;

-- Stores: lectura pública (necesaria para /tienda/[slug]), escritura solo del dueño
drop policy if exists "Lectura pública de tiendas" on public.stores;
create policy "Lectura pública de tiendas"
  on public.stores for select
  using (true);

drop policy if exists "Dueño crea su tienda" on public.stores;
create policy "Dueño crea su tienda"
  on public.stores for insert
  with check (auth.uid() = owner_id);

drop policy if exists "Dueño actualiza su tienda" on public.stores;
create policy "Dueño actualiza su tienda"
  on public.stores for update
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

drop policy if exists "Dueño elimina su tienda" on public.stores;
create policy "Dueño elimina su tienda"
  on public.stores for delete
  using (auth.uid() = owner_id);

-- Products: lectura pública, escritura solo del dueño de la tienda
drop policy if exists "Lectura pública de productos" on public.products;
create policy "Lectura pública de productos"
  on public.products for select
  using (true);

drop policy if exists "Dueño gestiona productos" on public.products;
create policy "Dueño gestiona productos"
  on public.products for all
  using (
    exists (
      select 1 from public.stores s
      where s.id = products.store_id and s.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.stores s
      where s.id = products.store_id and s.owner_id = auth.uid()
    )
  );

-- Exchange rates: lectura pública, escritura solo vía service_role (cron)
drop policy if exists "Lectura pública de tasas" on public.exchange_rates;
create policy "Lectura pública de tasas"
  on public.exchange_rates for select
  using (true);

drop policy if exists "Dueño lee métricas de su tienda" on public.store_metrics_daily;
create policy "Dueño lee métricas de su tienda"
  on public.store_metrics_daily for select
  using (
    exists (
      select 1 from public.stores s
      where s.id = store_metrics_daily.store_id and s.owner_id = auth.uid()
    )
  );

drop policy if exists "Dueño lee búsquedas sin resultado de su tienda" on public.store_missed_searches;
create policy "Dueño lee búsquedas sin resultado de su tienda"
  on public.store_missed_searches for select
  using (
    exists (
      select 1 from public.stores s
      where s.id = store_missed_searches.store_id and s.owner_id = auth.uid()
    )
  );

-- ==========================================
-- Storage: Bucket público para logos y fotos
-- ==========================================
insert into storage.buckets (id, name, public)
values ('store-assets', 'store-assets', true)
on conflict (id) do nothing;

drop policy if exists "Acceso público a imágenes de tiendas" on storage.objects;
create policy "Acceso público a imágenes de tiendas"
  on storage.objects for select
  using (bucket_id = 'store-assets');

drop policy if exists "Usuarios autenticados suben imágenes a su tienda" on storage.objects;
create policy "Usuarios autenticados suben imágenes a su tienda"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'store-assets'
    and exists (
      select 1 from public.stores s
      where s.id::text = split_part(storage.objects.name, '/', 1)
        and s.owner_id = auth.uid()
    )
  );

-- Migración incremental segura para tiendas existentes
alter table public.stores
  add column if not exists payment_methods jsonb not null default '{}'::jsonb;

drop policy if exists "Dueños actualizan imágenes de su tienda" on storage.objects;
create policy "Dueños actualizan imágenes de su tienda"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'store-assets'
    and exists (
      select 1 from public.stores s
      where s.id::text = split_part(storage.objects.name, '/', 1)
        and s.owner_id = auth.uid()
    )
  );

-- Migración incremental segura para tiendas existentes
alter table public.stores
  add column if not exists payment_methods jsonb not null default '{}'::jsonb;

drop policy if exists "Dueños actualizan o eliminan imágenes de su tienda" on storage.objects;
create policy "Dueños actualizan o eliminan imágenes de su tienda"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'store-assets'
    and exists (
      select 1 from public.stores s
      where s.id::text = split_part(storage.objects.name, '/', 1)
        and s.owner_id = auth.uid()
    )
  );

-- Migración incremental segura para tiendas existentes
alter table public.stores
  add column if not exists payment_methods jsonb not null default '{}'::jsonb;
