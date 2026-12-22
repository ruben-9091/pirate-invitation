-- =============================================================================
-- Invitación pirata · Esquema de Supabase
-- =============================================================================
-- Pega todo este archivo en el SQL Editor de tu proyecto de Supabase
-- (Dashboard → SQL Editor → New query → Run). Es idempotente: se puede volver
-- a ejecutar sin miedo.
--
-- Seguridad:
--   · Los invitados (rol anon) NO pueden leer ni borrar la tabla.
--     Solo pueden crear o modificar su propia respuesta a través de las
--     funciones create_rsvp / update_rsvp (SECURITY DEFINER).
--     Para modificar necesitan el edit_token secreto que reciben al confirmar.
--   · El administrador (usuario con sesión iniciada en Supabase Auth) puede
--     listar y borrar respuestas. La columna edit_token nunca se envía al panel.
-- =============================================================================

-- 1. Tabla de confirmaciones ---------------------------------------------------

create table if not exists public.rsvps (
  id uuid primary key default gen_random_uuid(),
  edit_token uuid not null default gen_random_uuid(),
  name text not null,
  attending boolean not null,
  companions_count integer not null default 0,
  companion_names text[] not null default '{}',
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint rsvps_name_length check (char_length(btrim(name)) between 2 and 80),
  constraint rsvps_companions_range check (companions_count between 0 and 10),
  constraint rsvps_notes_length check (char_length(notes) <= 300),
  constraint rsvps_declined_has_no_companions
    check (attending or (companions_count = 0 and cardinality(companion_names) = 0))
);

create index if not exists rsvps_created_at_idx on public.rsvps (created_at desc);

-- 2. Permisos y seguridad a nivel de fila (RLS) --------------------------------

alter table public.rsvps enable row level security;

-- Nadie accede a la tabla directamente salvo el administrador autenticado
-- (y solo para leer y borrar; las altas y cambios van por las funciones).
revoke all on table public.rsvps from anon;
revoke all on table public.rsvps from authenticated;
grant select, delete on table public.rsvps to authenticated;

drop policy if exists "admin_read_rsvps" on public.rsvps;
create policy "admin_read_rsvps"
  on public.rsvps
  for select
  to authenticated
  using (true);

drop policy if exists "admin_delete_rsvps" on public.rsvps;
create policy "admin_delete_rsvps"
  on public.rsvps
  for delete
  to authenticated
  using (true);

-- 3. Limpieza y validación de los datos ----------------------------------------
-- Recorta espacios, limita longitudes y lanza un error si algo no es válido.
-- No es accesible desde fuera: solo la usan las funciones de abajo.

create or replace function public.clean_rsvp(
  p_name text,
  p_attending boolean,
  p_companions_count integer,
  p_companion_names text[],
  p_notes text,
  out o_name text,
  out o_attending boolean,
  out o_companions_count integer,
  out o_companion_names text[],
  out o_notes text
)
language plpgsql
immutable
set search_path = ''
as $$
begin
  if p_attending is null then
    raise exception 'invalid_attendance';
  end if;

  o_name := btrim(regexp_replace(coalesce(p_name, ''), '\s+', ' ', 'g'));
  o_notes := btrim(coalesce(p_notes, ''));
  o_attending := p_attending;

  if char_length(o_name) < 2 or char_length(o_name) > 80 then
    raise exception 'invalid_name';
  end if;

  if char_length(o_notes) > 300 then
    raise exception 'invalid_notes';
  end if;

  if p_attending then
    o_companions_count := coalesce(p_companions_count, 0);
    if o_companions_count < 0 or o_companions_count > 10 then
      raise exception 'invalid_companions';
    end if;

    select coalesce(array_agg(left(cleaned, 60) order by ord), '{}'::text[])
      into o_companion_names
      from (
        select
          ord,
          btrim(regexp_replace(coalesce(item, ''), '\s+', ' ', 'g')) as cleaned
        from unnest(coalesce(p_companion_names, '{}'::text[])) with ordinality as t(item, ord)
        where ord <= o_companions_count
      ) as names
     where cleaned <> '';
  else
    if coalesce(p_companions_count, 0) <> 0 then
      raise exception 'invalid_companions';
    end if;

    if exists (
      select 1
      from unnest(coalesce(p_companion_names, '{}'::text[])) as item
      where btrim(coalesce(item, '')) <> ''
    ) then
      raise exception 'invalid_companions';
    end if;

    o_companions_count := 0;
    o_companion_names := '{}'::text[];
  end if;
end;
$$;

revoke all on function public.clean_rsvp(text, boolean, integer, text[], text) from public;
revoke all on function public.clean_rsvp(text, boolean, integer, text[], text)
  from anon, authenticated;

-- 4. Crear una confirmación ----------------------------------------------------
-- Devuelve la fila creada, incluido el edit_token secreto para poder editarla.

create or replace function public.create_rsvp(
  p_name text,
  p_attending boolean,
  p_companions_count integer,
  p_companion_names text[],
  p_notes text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_name text;
  v_attending boolean;
  v_count integer;
  v_names text[];
  v_notes text;
  v_row public.rsvps;
begin
  select c.o_name, c.o_attending, c.o_companions_count, c.o_companion_names, c.o_notes
    into v_name, v_attending, v_count, v_names, v_notes
    from public.clean_rsvp(
      p_name, p_attending, p_companions_count, p_companion_names, p_notes
    ) as c;

  insert into public.rsvps (name, attending, companions_count, companion_names, notes)
  values (v_name, v_attending, v_count, v_names, v_notes)
  returning * into v_row;

  return jsonb_build_object(
    'id', v_row.id,
    'edit_token', v_row.edit_token,
    'name', v_row.name,
    'attending', v_row.attending,
    'companions_count', v_row.companions_count,
    'companion_names', v_row.companion_names,
    'notes', v_row.notes,
    'created_at', v_row.created_at,
    'updated_at', v_row.updated_at
  );
end;
$$;

revoke all on function public.create_rsvp(text, boolean, integer, text[], text) from public;
grant execute on function public.create_rsvp(text, boolean, integer, text[], text)
  to anon, authenticated;

-- 5. Modificar la propia confirmación ------------------------------------------
-- Solo funciona si coinciden el id y el edit_token secreto del invitado.

create or replace function public.update_rsvp(
  p_id uuid,
  p_edit_token uuid,
  p_name text,
  p_attending boolean,
  p_companions_count integer,
  p_companion_names text[],
  p_notes text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_name text;
  v_attending boolean;
  v_count integer;
  v_names text[];
  v_notes text;
  v_row public.rsvps;
begin
  if p_id is null or p_edit_token is null then
    raise exception 'not_found';
  end if;

  select c.o_name, c.o_attending, c.o_companions_count, c.o_companion_names, c.o_notes
    into v_name, v_attending, v_count, v_names, v_notes
    from public.clean_rsvp(
      p_name, p_attending, p_companions_count, p_companion_names, p_notes
    ) as c;

  update public.rsvps
     set name = v_name,
         attending = v_attending,
         companions_count = v_count,
         companion_names = v_names,
         notes = v_notes,
         updated_at = now()
   where id = p_id
     and edit_token = p_edit_token
  returning * into v_row;

  if not found then
    raise exception 'not_found';
  end if;

  return jsonb_build_object(
    'id', v_row.id,
    'edit_token', v_row.edit_token,
    'name', v_row.name,
    'attending', v_row.attending,
    'companions_count', v_row.companions_count,
    'companion_names', v_row.companion_names,
    'notes', v_row.notes,
    'created_at', v_row.created_at,
    'updated_at', v_row.updated_at
  );
end;
$$;

revoke all on function public.update_rsvp(uuid, uuid, text, boolean, integer, text[], text)
  from public;
grant execute on function public.update_rsvp(uuid, uuid, text, boolean, integer, text[], text)
  to anon, authenticated;

-- 6. Tiempo real ---------------------------------------------------------------
-- Permite que el panel /admin reciba las respuestas nuevas al instante.

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'rsvps'
  ) then
    alter publication supabase_realtime add table public.rsvps;
  end if;
end
$$;
