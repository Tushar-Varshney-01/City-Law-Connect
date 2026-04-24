-- Add specialization_slug column and backfill from specializations
-- Run this in the Supabase SQL editor.

alter table if exists public.lawyers
  add column if not exists specialization_slug text[] default '{}';

-- Backfill using a canonical slug map
update public.lawyers
set specialization_slug = (
  select array_agg(distinct mapped_slug)
  from (
    select case
      when s ilike '%criminal%' then 'criminal'
      when s ilike '%family%' then 'family'
      when s ilike '%corporate%' or s ilike '%business%' then 'corporate'
      when s ilike '%property%' or s ilike '%real estate%' then 'property'
      when s ilike '%labour%' or s ilike '%labor%' or s ilike '%employment%' then 'labour'
      when s ilike '%consumer%' then 'consumer'
      when s ilike '%civil%' or s ilike '%contract%' or s ilike '%tenant%' then 'civil'
      else 'civil'
    end as mapped_slug
    from unnest(coalesce(specializations, '{}')) as s
  ) mapped
)
where specialization_slug is null or specialization_slug = '{}';
