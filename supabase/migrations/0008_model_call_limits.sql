-- Model call limits (SECURITY_REVIEW.md F1). Every route that calls the model takes one call from
-- a bucket first. A bucket is an opaque key the server derives from the caller's IP address, or
-- from the reader's id when signed in, with a server-only secret (lib/server/rate-limit.ts), so a
-- caller holding the public anon key cannot work out anyone else's bucket and use it up.
--
-- Counts are kept per bucket per fixed one-hour window. The limit is set here, not by the caller,
-- so calling the function directly cannot raise it. The table has row-level security on and no
-- policies, and nobody but the function can read or write it.
--
-- Plain Postgres; paste into the Supabase SQL editor and run once, after 0007.

create table public.model_call_counts (
  bucket text not null check (char_length(bucket) between 1 and 128),
  window_start timestamptz not null,
  calls int not null default 0,
  primary key (bucket, window_start)
);

create index model_call_counts_window_idx on public.model_call_counts (window_start);

alter table public.model_call_counts enable row level security;
revoke all on public.model_call_counts from public, anon, authenticated;

-- Takes one call from the bucket for the current hour. True when the call is allowed, false when
-- the bucket has used its 30 calls this hour. Old windows are cleared as it goes.
create function public.take_model_call(p_bucket text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  call_limit constant int := 30;
  this_window timestamptz := date_trunc('hour', now());
  used int;
begin
  if p_bucket is null or char_length(p_bucket) not between 1 and 128 then
    raise exception 'take_model_call needs a bucket' using errcode = '22023';
  end if;

  delete from public.model_call_counts where window_start < this_window - interval '1 day';

  insert into public.model_call_counts as c (bucket, window_start, calls)
  values (p_bucket, this_window, 1)
  on conflict (bucket, window_start) do update set calls = c.calls + 1
  returning c.calls into used;

  return used <= call_limit;
end;
$$;

revoke execute on function public.take_model_call(text) from public;
grant execute on function public.take_model_call(text) to anon, authenticated;
