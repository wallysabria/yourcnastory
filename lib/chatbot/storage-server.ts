import 'server-only';
import { UpstashChatStorage, restTransport, ChatStorageError } from './storage';
export function chatStorage() {
  const url = process.env.UPSTASH_REDIS_REST_URL,
    token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url && !token) return null;
  // Current owner authorization is restricted to the dedicated private preview branch.
  if (
    !(
      (process.env.VERCEL_ENV === 'preview' &&
        process.env.VERCEL_GIT_COMMIT_REF === 'phase-06-chatbot') ||
      (process.env.VERCEL_ENV === 'production' &&
        process.env.CHAT_TEAM_TESTING === 'true' &&
        process.env.SITE_LAUNCH_APPROVED !== 'true')
    ) ||
    !url ||
    !token
  )
    throw new ChatStorageError();
  return new UpstashChatStorage('ycna:chat:preview:career-seekers', restTransport(url, token));
}
