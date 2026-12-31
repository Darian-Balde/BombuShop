-- Etiquetas estructuradas para describir y filtrar perfumes.
alter table public.perfumes
  add column if not exists gender text,
  add column if not exists seasons text[] not null default '{}',
  add column if not exists moments text[] not null default '{}',
  add column if not exists occasions text[] not null default '{}';

alter table public.perfumes
  drop constraint if exists perfumes_gender_check;
alter table public.perfumes
  add constraint perfumes_gender_check
  check (gender is null or gender in ('Hombre', 'Mujer', 'Unisex'));

alter table public.perfumes
  drop constraint if exists perfumes_seasons_check;
alter table public.perfumes
  add constraint perfumes_seasons_check
  check (
    seasons <@ array['Invierno', 'Primavera', 'Verano', 'Otoño']::text[]
    and array_position(seasons, null) is null
  );

alter table public.perfumes
  drop constraint if exists perfumes_moments_check;
alter table public.perfumes
  add constraint perfumes_moments_check
  check (
    moments <@ array['Día', 'Noche']::text[]
    and array_position(moments, null) is null
  );

alter table public.perfumes
  drop constraint if exists perfumes_occasions_check;
alter table public.perfumes
  add constraint perfumes_occasions_check
  check (
    occasions <@ array['Diario', 'Fiesta', 'Cita', 'Oficina']::text[]
    and array_position(occasions, null) is null
  );
