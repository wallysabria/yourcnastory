import 'server-only';
import config from '@/content/chatbot/config.json';
export function teamTestingEnabled() {
  return (
    config.teamTestingApproved &&
    Boolean(
      process.env.ANTHROPIC_API_KEY &&
      process.env.UPSTASH_REDIS_REST_URL &&
      process.env.UPSTASH_REDIS_REST_TOKEN,
    ) &&
    ((process.env.VERCEL_ENV === 'preview' &&
      process.env.VERCEL_GIT_COMMIT_REF === 'phase-06-chatbot') ||
      (process.env.VERCEL_ENV === 'production' &&
        process.env.CHAT_TEAM_TESTING === 'true' &&
        process.env.SITE_LAUNCH_APPROVED !== 'true' &&
        Boolean(process.env.CHAT_SESSION_SECRET)))
  );
}
