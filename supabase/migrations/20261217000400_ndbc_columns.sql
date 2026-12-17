-- Fix column positions in ops.ndbc_row (PRES is field 16, ATMP 18, WTMP 19) and treat a dominant wave
-- period of 0 s as missing (some partner buoys report 0 when there is no wave sensor).
create or replace function ops.ndbc_row(line text, now_ts timestamptz)
returns jsonb language plpgsql immutable set search_path = '' as $$
declare f text[]; t timestamptz;
begin
  if line is null or line = '' or left(line, 1) = '#' then return null; end if;
  f := regexp_split_to_array(btrim(line), '\s+');
  if array_length(f, 1) < 19 then return null; end if;
  begin
    t := make_timestamptz(f[4]::int, f[5]::int, f[6]::int, f[7]::int, f[8]::int, 0, 'UTC');
  exception when others then return null; end;
  if t < now_ts - interval '6 hours' or t > now_ts + interval '1 hour' then return null; end if;
  return jsonb_build_array(
    f[1], f[2]::double precision, f[3]::double precision, to_char(t at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI"Z"'),
    case when f[9] ~ '^-?[0-9.]+$' then f[9]::int end,
    case when f[10] ~ '^-?[0-9.]+$' then f[10]::numeric end,
    case when f[11] ~ '^-?[0-9.]+$' then f[11]::numeric end,
    case when f[12] ~ '^-?[0-9.]+$' then f[12]::numeric end,
    case when f[13] ~ '^-?[0-9.]+$' and f[13]::numeric > 0 then f[13]::numeric end,
    case when f[18] ~ '^-?[0-9.]+$' then f[18]::numeric end,
    case when f[19] ~ '^-?[0-9.]+$' then f[19]::numeric end,
    case when f[16] ~ '^-?[0-9.]+$' then f[16]::numeric end);
end;
$$;
revoke all on function ops.ndbc_row(text, timestamptz) from public, anon, authenticated;
