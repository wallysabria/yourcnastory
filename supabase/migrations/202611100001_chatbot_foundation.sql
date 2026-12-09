-- QCHF-Chatbot / ktntsyxdeleoseidakjt
-- Foundation only. Run in Supabase SQL Editor as postgres.
-- No credentials, model calls, public APIs or login-enabled application roles.
-- Deliberately not rerunnable: an existing chatbot schema requires inspection first.
begin;
create schema chatbot;
revoke all on schema chatbot from public, anon, authenticated, service_role;
create role ycna_chat_runtime nologin noinherit nosuperuser nocreatedb nocreaterole noreplication nobypassrls;
create role ycna_chat_review nologin noinherit nosuperuser nocreatedb nocreaterole noreplication nobypassrls;
grant usage on schema chatbot to ycna_chat_runtime, ycna_chat_review;
alter default privileges in schema chatbot revoke all on tables from public, anon, authenticated, service_role;
alter default privileges in schema chatbot revoke execute on functions from public, anon, authenticated, service_role;

create table chatbot.sessions (
 id uuid primary key,
 locale text not null check (locale in ('en','es')),
 page text not null check (length(page) between 1 and 300 and left(page,1)='/'),
 created_at timestamptz not null default now(),
 expires_at timestamptz not null default (now() + interval '12 months'),
 turns integer not null default 0 check (turns between 0 and 60),
 check (expires_at > created_at)
);
create index sessions_expiry on chatbot.sessions(expires_at);
create table chatbot.messages (
 id uuid primary key,
 session_id uuid not null references chatbot.sessions(id) on delete cascade,
 request_id uuid not null unique,
 created_at timestamptz not null default now(),
 question_redacted text not null check (length(question_redacted) <= 4000),
 answer_redacted text not null check (length(answer_redacted) <= 5000),
 source_ids text[] not null default '{}',
 outcome text not null check (outcome in ('answered','partial','clarified','unclear','out_of_scope','handoff')),
 topic text not null check (length(topic) <= 80),
 model_id text not null check (length(model_id) <= 120),
 knowledge_version text not null check (length(knowledge_version) <= 128),
 input_tokens integer not null check (input_tokens >= 0),
 cached_tokens integer not null check (cached_tokens between 0 and input_tokens),
 output_tokens integer not null check (output_tokens >= 0),
 latency_ms integer not null check (latency_ms >= 0)
);
create index messages_session on chatbot.messages(session_id,created_at);
create table chatbot.signup_events (
 id uuid primary key,
 session_id uuid not null references chatbot.sessions(id) on delete cascade,
 created_at timestamptz not null default now()
);
create index signup_session on chatbot.signup_events(session_id);
create table chatbot.rate_windows (
 visitor_hash text not null check (visitor_hash ~ '^[a-f0-9]{64}$'),
 window_start timestamptz not null,
 requests integer not null check (requests between 0 and 120),
 expires_at timestamptz not null,
 primary key(visitor_hash,window_start),
 check(expires_at > window_start)
);
create index rate_expiry on chatbot.rate_windows(expires_at);
create table chatbot.request_leases (
 session_id uuid primary key references chatbot.sessions(id) on delete cascade,
 request_id uuid not null unique,
 expires_at timestamptz not null
);
create table chatbot.spend_periods (
 period_kind text not null check(period_kind in ('day','month')),
 period_start date not null,
 cap_microusd bigint not null check(cap_microusd >= 0),
 reserved_microusd bigint not null default 0 check(reserved_microusd >= 0),
 spent_microusd bigint not null default 0 check(spent_microusd >= 0),
 primary key(period_kind,period_start),
 check(reserved_microusd + spent_microusd <= cap_microusd)
);
-- No session/text/visitor data in financial records; unresolved reservations survive cleanup.
create table chatbot.spend_reservations (
 request_id uuid primary key,
 created_at timestamptz not null default now(),
 day_start date not null,
 month_start date not null,
 price_version text not null check(length(price_version) between 1 and 120),
 reserved_microusd bigint not null check(reserved_microusd > 0),
 actual_microusd bigint check(actual_microusd between 0 and reserved_microusd),
 status text not null default 'reserved' check(status in ('reserved','settled','reconcile')),
 check((status='settled') = (actual_microusd is not null))
);
-- No default budget/model/prices: live calls must remain blocked pending owner decisions.
-- No table write grants: reviewed transactional functions are a later migration.
-- Explicit statements make RLS verifiable by readers and SQL tooling.
alter table chatbot.sessions enable row level security;
revoke all on chatbot.sessions from public, anon, authenticated, service_role, ycna_chat_runtime, ycna_chat_review;
alter table chatbot.messages enable row level security;
revoke all on chatbot.messages from public, anon, authenticated, service_role, ycna_chat_runtime, ycna_chat_review;
alter table chatbot.signup_events enable row level security;
revoke all on chatbot.signup_events from public, anon, authenticated, service_role, ycna_chat_runtime, ycna_chat_review;
alter table chatbot.rate_windows enable row level security;
revoke all on chatbot.rate_windows from public, anon, authenticated, service_role, ycna_chat_runtime, ycna_chat_review;
alter table chatbot.request_leases enable row level security;
revoke all on chatbot.request_leases from public, anon, authenticated, service_role, ycna_chat_runtime, ycna_chat_review;
alter table chatbot.spend_periods enable row level security;
revoke all on chatbot.spend_periods from public, anon, authenticated, service_role, ycna_chat_runtime, ycna_chat_review;
alter table chatbot.spend_reservations enable row level security;
revoke all on chatbot.spend_reservations from public, anon, authenticated, service_role, ycna_chat_runtime, ycna_chat_review;
-- Review role sees only unexpired transcript records through restricted views.
create view chatbot.review_sessions with (security_barrier=true) as
 select id,locale,page,created_at,expires_at from chatbot.sessions where expires_at > now();
create view chatbot.review_messages with (security_barrier=true) as
 select m.* from chatbot.messages m join chatbot.sessions s on s.id=m.session_id where s.expires_at > now();
create view chatbot.review_signups with (security_barrier=true) as
 select e.* from chatbot.signup_events e join chatbot.sessions s on s.id=e.session_id where s.expires_at > now();
grant select on chatbot.review_sessions, chatbot.review_messages, chatbot.review_signups to ycna_chat_review;

-- Owner-executed cleanup; never grant to public/runtime/review.
create function chatbot.cleanup_expired() returns void
language plpgsql security definer set search_path = '' as $$
begin
 delete from chatbot.request_leases where expires_at <= now();
 delete from chatbot.rate_windows where expires_at <= now();
 delete from chatbot.sessions where expires_at <= now();
end $$;
revoke all on function chatbot.cleanup_expired() from public, anon, authenticated, service_role, ycna_chat_runtime, ycna_chat_review;
commit;
