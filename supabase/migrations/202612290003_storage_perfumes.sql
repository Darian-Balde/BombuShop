-- Bucket público Perfumes y políticas de Storage equivalentes al estado remoto:
-- lectura pública y alta/edición/borrado solo para usuarios autenticados.
-- Los nombres de las políticas se conservan iguales a los del proyecto Supabase.

insert into storage.buckets (id, name, public)
values ('Perfumes', 'Perfumes', true)
on conflict (id) do update
  set name = excluded.name,
      public = excluded.public;

drop policy if exists "Lectura 87akzz_0" on storage.objects;
create policy "Lectura 87akzz_0"
  on storage.objects for select
  to public
  using (bucket_id = 'Perfumes');

drop policy if exists "subida/edicion 87akzz_0" on storage.objects;
create policy "subida/edicion 87akzz_0"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'Perfumes');

drop policy if exists "subida/edicion 87akzz_1" on storage.objects;
create policy "subida/edicion 87akzz_1"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'Perfumes');

drop policy if exists "subida/edicion 87akzz_2" on storage.objects;
create policy "subida/edicion 87akzz_2"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'Perfumes');

drop policy if exists "subida/edicion 87akzz_3" on storage.objects;
create policy "subida/edicion 87akzz_3"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'Perfumes');
