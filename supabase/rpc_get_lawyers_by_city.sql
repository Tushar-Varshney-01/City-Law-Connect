-- Create a city-aware RPC for lawyer matching
-- Run this in the Supabase SQL editor.

create or replace function public.get_lawyers_by_city(
  p_city text,
  p_city_candidates text[] default '{}',
  p_fallback_cities text[] default '{}',
  p_specializations text[] default null,
  p_specialization_slugs text[] default null
)
returns setof public.lawyers
language sql
stable
as $$
  with city_candidates as (
    select unnest(array_remove(p_city_candidates, null)) as city
  ),
  fallback_candidates as (
    select unnest(array_remove(p_fallback_cities, null)) as city
  ),
  primary_matches as (
    select *
    from public.lawyers
    where (
      exists (
        select 1
        from city_candidates c
        where (city ilike '%' || c.city || '%' or location ilike '%' || c.city || '%')
      )
    )
    and (
      (p_specialization_slugs is null and p_specializations is null)
      or (p_specialization_slugs is not null and specialization_slug && p_specialization_slugs)
      or (p_specialization_slugs is null and p_specializations is not null and specializations && p_specializations)
    )
  ),
  fallback_matches as (
    select *
    from public.lawyers
    where not exists (select 1 from primary_matches)
    and (
      exists (
        select 1
        from fallback_candidates c
        where (city ilike '%' || c.city || '%' or location ilike '%' || c.city || '%')
      )
    )
    and (
      (p_specialization_slugs is null and p_specializations is null)
      or (p_specialization_slugs is not null and specialization_slug && p_specialization_slugs)
      or (p_specialization_slugs is null and p_specializations is not null and specializations && p_specializations)
    )
  )
  select * from primary_matches
  union all
  select * from fallback_matches;
$$;

-- Optional indexes to speed up ilike queries
-- create index if not exists lawyers_city_trgm_idx on public.lawyers using gin (city gin_trgm_ops);
-- create index if not exists lawyers_location_trgm_idx on public.lawyers using gin (location gin_trgm_ops);
