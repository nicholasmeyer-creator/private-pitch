-- Run after applying the hardening migration to a local Supabase database.
-- This is read-only and is intended for review before applying the migration to hosted.

select
  schemaname,
  tablename,
  policyname,
  roles,
  cmd,
  qual,
  with_check
from pg_policies
where schemaname = 'public'
  and tablename like 'pp_%'
order by tablename, policyname;

select
  table_schema,
  table_name,
  grantee,
  privilege_type
from information_schema.table_privileges
where table_schema = 'public'
  and table_name like 'pp_%'
  and grantee in ('anon', 'authenticated', 'PUBLIC')
order by table_name, grantee, privilege_type;

select
  routine_schema,
  routine_name,
  grantee,
  privilege_type
from information_schema.routine_privileges
where routine_schema = 'public'
  and routine_name like 'pp_%'
  and grantee in ('anon', 'authenticated', 'PUBLIC')
order by routine_name, grantee;

select
  'pp_public_listings columns' as check_name,
  string_agg(column_name, ', ' order by ordinal_position) as exposed_columns
from information_schema.routine_columns
where specific_schema = 'public'
  and routine_name = 'pp_public_listings';

select
  'pp_agent_listings columns' as check_name,
  string_agg(column_name, ', ' order by ordinal_position) as exposed_columns
from information_schema.routine_columns
where specific_schema = 'public'
  and routine_name = 'pp_agent_listings';
