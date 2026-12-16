-- aurora_grid and aurora_meta are already readable by anyone (RLS policy + grant), so aurora_at does not
-- need elevated rights. Running it as the caller clears the security advisor warning and means it can
-- never read more than the caller could.
alter function public.aurora_at(double precision, double precision) security invoker;
