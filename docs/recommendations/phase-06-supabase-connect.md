# QCHF-Chatbot — owner setup steps

Project: QCHF-Chatbot; ID `ktntsyxdeleoseidakjt`; agency-owned; Free; region reported as Americas (exact region code not yet supplied).

## 1. Create the private foundation

In [this project's SQL Editor](https://supabase.com/dashboard/project/ktntsyxdeleoseidakjt/sql/new), paste the entire contents of `supabase/migrations/202611100001_chatbot_foundation.sql` and run it as the default postgres role.

Expected: successful execution with no result rows. This creates a private schema, seven empty tables, read-only filtered review views, disabled-login roles and a restricted cleanup function. It changes no existing public tables and creates no budget, credential, model call or enabled chatbot. If the chatbot schema or role already exists, the transaction intentionally fails instead of overwriting it; share the error text with credentials omitted.

## 2. Verify

Run `supabase/checks/chatbot-foundation.sql` in a new query. Expected:

- Schema `chatbot`; seven tables with rowsecurity=true.
- Both ycna roles: rolcanlogin=false, rolsuper=false, rolbypassrls=false.
- Schema access false for anon/authenticated/service_role; true for the two ycna roles.
- runtime_direct_write=false, review_raw_access=false, review_view_access=true.
- budget_periods=0 (no approved spending cap yet).

These are owner-run verification queries. No local PostgreSQL engine or authenticated Supabase session was available when the files were prepared; SQL execution has not yet been verified. A private schema and RLS/grants do not themselves validate redaction, atomic limits or spending enforcement.

## 3. Enable retention

Enable pg_cron under Database > Extensions (or the Cron integration), then run `supabase/enable-chatbot-retention.sql` once. Verify its named hourly job is active using the final commented query in the checks file. Cleanup cascades expired sessions to messages/signup events and deletes expired counters/leases. It deliberately preserves unresolved financial reservations. A paused Free project cannot execute scheduled jobs; expired records are nevertheless excluded from the review views on query. Monitor the job after unpausing and before launch.

Do not add chatbot to the Data API's exposed schemas. For this dedicated database, disable the Data API if unused; server-side pooled SQL does not require it.

## 4. Tell me the outcome

Send “foundation succeeded” and whether the checks match, or the sanitized error text. Do not send passwords, role credentials or connection strings.

The runtime adapter, transactional reserve/settle functions and concurrency tests come next. Roles intentionally remain NOLOGIN with no runtime write grants until that layer is ready. We will then set role passwords privately and place pooled URLs in Vercel Production variables `CHAT_DATABASE_URL` and `CHAT_REVIEW_DATABASE_URL`, plus server-only signing/hash secrets. Use the dashboard's actual transaction pooler host; do not guess it from “Americas.” Custom-role pooler usernames are `ycna_chat_runtime.ktntsyxdeleoseidakjt` and `ycna_chat_review.ktntsyxdeleoseidakjt`.

No service-role/anon key is needed for this design. Do not use the postgres administrator URL in the deployed application. Ordinary previews stay mocked. Connecting storage alone will not enable OpenAI or the public chatbot.

## References

[Supabase roles](https://supabase.com/docs/guides/database/postgres/roles), [connection pooling](https://supabase.com/docs/guides/database/connecting-to-postgres), [Cron](https://supabase.com/docs/guides/cron).
