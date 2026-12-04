-- The event trigger keeps running as its owner; client roles must not invoke it.
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
