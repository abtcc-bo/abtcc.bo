-- Latido para la tarea de mantenimiento del Worker (src/worker.ts → despertarSupabase), dos veces al día.
-- El plan gratuito pausa el proyecto tras 7 días sin actividad. La tarea llama a esta función con la clave secreta:
-- pasa por la base de datos sin leer ningún dato de socios. La clave secreta (service_role) no tiene permiso para
-- leer la tabla socios, y no hace falta dárselo.
create or replace function public.latido()
returns boolean
language sql
stable
set search_path = ''
as $$
	select true
$$;

revoke execute on function public.latido() from public, anon, authenticated;
grant execute on function public.latido() to service_role;
