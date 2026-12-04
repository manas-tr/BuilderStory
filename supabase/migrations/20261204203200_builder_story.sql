-- Builder Story only. No changes to unrelated schemas or projects.
begin;
create schema if not exists builder_story;
grant usage on schema builder_story to service_role, authenticated;
create table builder_story.profiles (
 user_id uuid primary key references auth.users(id) on delete cascade,
 github_id text not null unique check (github_id ~ '^[0-9]{1,20}$'),
 login text not null check (login ~ '^[a-zA-Z0-9-]{1,39}$'),
 display_name text not null,
 avatar_url text not null,
 location text,
 story jsonb,
 story_year integer,
 languages text[] not null default '{}',
 topics text[] not null default '{}',
 matching_enabled boolean not null default false,
 public_slug uuid unique,
 generated_at timestamptz,
 created_at timestamptz not null default now()
);
create table builder_story.import_jobs (
 id uuid primary key,
 user_id uuid not null references builder_story.profiles(user_id) on delete cascade,
 year integer not null check (year between 2008 and 2100),
 status text not null default 'queued' check (status in ('queued','running','completed','failed')),
 token_ciphertext text,
 error_code text,
 created_at timestamptz not null default now(),
 expires_at timestamptz not null default (now()+interval '1 hour'),
 published_at timestamptz,
 finished_at timestamptz
);
create unique index one_active_import_per_builder on builder_story.import_jobs(user_id) where status in ('queued','running');
create index jobs_outbox on builder_story.import_jobs(created_at) where status='queued' and published_at is null;
create index jobs_expiring on builder_story.import_jobs(expires_at) where status in ('queued','running');
create index jobs_owner_recent on builder_story.import_jobs(user_id,created_at desc);
create index matching_topics on builder_story.profiles using gin(topics) where matching_enabled=true;
create index matching_languages on builder_story.profiles using gin(languages) where matching_enabled=true;
alter table builder_story.profiles enable row level security;
alter table builder_story.import_jobs enable row level security;
create policy owner_reads_own_profile on builder_story.profiles for select to authenticated using ((select auth.uid())=user_id);
grant select on builder_story.profiles to authenticated;
grant all on all tables in schema builder_story to service_role;
-- Imports and tokens are server-only: no grants or policies for client roles.
create function builder_story.enqueue_import(p_user_id uuid,p_job_id uuid,p_year integer,p_token text,p_person jsonb)
returns uuid language plpgsql security invoker set search_path='' as $$
declare existing_id uuid;
begin
 perform pg_advisory_xact_lock(hashtextextended(p_user_id::text,0));
 update builder_story.import_jobs set status='failed',error_code='expired',token_ciphertext=null,finished_at=now()
 where user_id=p_user_id and status in ('queued','running') and expires_at<=now();
 select id into existing_id from builder_story.import_jobs where user_id=p_user_id and status in ('queued','running') limit 1;
 if existing_id is not null then return existing_id; end if;
 if (select count(*) from builder_story.import_jobs where user_id=p_user_id and created_at>now()-interval '24 hours')>=3 then
  raise exception 'IMPORT_LIMIT' using errcode='P0001';
 end if;
 insert into builder_story.profiles(user_id,github_id,login,display_name,avatar_url,location)
 values(p_user_id,p_person->>'id',p_person->>'login',p_person->>'name',p_person->>'avatarUrl',p_person->>'location')
 on conflict(user_id) do update set login=excluded.login,display_name=excluded.display_name,avatar_url=excluded.avatar_url,location=excluded.location;
 insert into builder_story.import_jobs(id,user_id,year,token_ciphertext) values(p_job_id,p_user_id,p_year,p_token);
 return p_job_id;
end $$;
create function builder_story.complete_import(p_job_id uuid,p_story jsonb)
returns boolean language plpgsql security invoker set search_path='' as $$
declare job builder_story.import_jobs;
begin
 select * into job from builder_story.import_jobs where id=p_job_id for update;
 if not found then return false; end if;
 if job.status='completed' then return true; end if;
 if job.status not in ('queued','running') or job.expires_at<=now() then return false; end if;
 if p_story->'person'->>'id'<>(select github_id from builder_story.profiles where user_id=job.user_id) then raise exception 'IDENTITY_MISMATCH'; end if;
 update builder_story.profiles set story=p_story,story_year=job.year,
  languages=array(select jsonb_array_elements_text(p_story->'languages')),
  topics=array(select jsonb_array_elements_text(p_story->'topics')),
  generated_at=now()
 where user_id=job.user_id;
 if not found then return false; end if;
 update builder_story.import_jobs set status='completed',token_ciphertext=null,finished_at=now() where id=p_job_id;
 return true;
end $$;
create function builder_story.match_candidates(p_user_id uuid)
returns table(github_id text,login text,display_name text,avatar_url text,location text,topics text[],languages text[])
language sql stable security invoker set search_path='' as $$
 with me as (
  select * from builder_story.profiles where user_id=p_user_id and matching_enabled=true
 ), candidates as (
  select p.*,cardinality(array(select unnest(p.topics) intersect select unnest(me.topics))) as topic_overlap,
   cardinality(array(select unnest(p.languages) intersect select unnest(me.languages))) as language_overlap
  from builder_story.profiles p cross join me
  where p.matching_enabled=true and p.user_id<>p_user_id and p.story_year=me.story_year
   and p.generated_at>now()-interval '90 days' and p.topics && me.topics
 )
 select c.github_id,c.login,c.display_name,c.avatar_url,c.location,c.topics,c.languages
 from candidates c where c.topic_overlap>=1 and c.topic_overlap+c.language_overlap>=2
 order by (2*c.topic_overlap+c.language_overlap) desc,c.user_id limit 100;
$$;
revoke all on all functions in schema builder_story from public,anon,authenticated;
grant execute on all functions in schema builder_story to service_role;
alter default privileges in schema builder_story revoke execute on functions from public;
commit;
