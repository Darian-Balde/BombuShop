-- RLS de las tablas del catálogo, equivalente al estado verificado en remoto:
-- lectura pública y escritura solo para usuarios autenticados desde /admin.
-- Los nombres de las políticas se conservan iguales a los del proyecto Supabase.

alter table public.perfumes enable row level security;
alter table public.promotions enable row level security;
alter table public.promotion_perfumes enable row level security;

drop policy if exists "Enable read access for all users" on public.perfumes;
create policy "Enable read access for all users"
  on public.perfumes for select
  to public
  using (true);

drop policy if exists "Admin full access" on public.perfumes;
create policy "Admin full access"
  on public.perfumes for all
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Enable read access for all users" on public.promotions;
create policy "Enable read access for all users"
  on public.promotions for select
  to public
  using (true);

drop policy if exists "Admin full access" on public.promotions;
create policy "Admin full access"
  on public.promotions for all
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Enable read access for all users" on public.promotion_perfumes;
create policy "Enable read access for all users"
  on public.promotion_perfumes for select
  to public
  using (true);

drop policy if exists "Admin full access" on public.promotion_perfumes;
create policy "Admin full access"
  on public.promotion_perfumes for all
  to authenticated
  using (true)
  with check (true);
