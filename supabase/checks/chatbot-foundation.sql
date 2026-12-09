-- Read-only checks. Run after the foundation migration.
select nspname as schema_name from pg_namespace where nspname='chatbot';
select tablename, rowsecurity from pg_tables where schemaname='chatbot' order by tablename;
select rolname, rolcanlogin, rolsuper, rolbypassrls from pg_roles where rolname in ('ycna_chat_runtime','ycna_chat_review');
select r.role_name,
       has_schema_privilege(r.role_name, 'chatbot', 'USAGE') as schema_access
from (values
  ('anon'::text),
  ('authenticated'::text),
  ('service_role'::text),
  ('ycna_chat_runtime'::text),
  ('ycna_chat_review'::text)
) as r(role_name);
select has_table_privilege('ycna_chat_runtime','chatbot.messages','INSERT') as runtime_direct_write,
 has_table_privilege('ycna_chat_review','chatbot.messages','SELECT') as review_raw_access,
 has_table_privilege('ycna_chat_review','chatbot.review_messages','SELECT') as review_view_access;
select count(*) as budget_periods from chatbot.spend_periods;
-- After enabling retention, separately check:
-- select jobname,schedule,active from cron.job where jobname='ycna-chat-retention';
