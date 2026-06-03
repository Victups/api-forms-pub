-- Criar usuário "prisma" no Supabase (rode no SQL Editor do projeto)
-- Troque 'custom_password' por uma senha forte e guarde para DATABASE_URL e DIRECT_URL
-- Doc: https://supabase.com/docs/guides/database/prisma

create user "prisma" with password '@Lux2k26' bypassrls createdb;

grant "prisma" to "postgres";

grant usage on schema public to prisma;
grant create on schema public to prisma;
grant all on all tables in schema public to prisma;
grant all on all routines in schema public to prisma;
grant all on all sequences in schema public to prisma;

alter default privileges for role postgres in schema public grant all on tables to prisma;
alter default privileges for role postgres in schema public grant all on routines to prisma;
alter default privileges for role postgres in schema public grant all on sequences to prisma;
