-- Restrict a project-generated RLS event-trigger function to database administrators.
-- The trigger remains active and continues to enable RLS on newly created public tables.
do $$
begin
  if to_regprocedure('public.rls_auto_enable()') is not null then
    execute 'revoke all on function public.rls_auto_enable() from public, anon, authenticated';
  end if;
end $$;
