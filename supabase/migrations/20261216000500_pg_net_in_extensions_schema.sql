-- Supabase security advisor: extensions should not live in the public schema.
drop extension if exists pg_net;
create extension pg_net with schema extensions;
