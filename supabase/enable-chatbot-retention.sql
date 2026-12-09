-- Run after enabling pg_cron in Supabase Database > Extensions.
-- Registers one hourly cleanup job; does not delete unexpired records.
select cron.schedule('ycna-chat-retention','17 * * * *','select chatbot.cleanup_expired();');
