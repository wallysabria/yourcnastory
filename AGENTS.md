<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `dist/docs/` before writing any code. Heed deprecation notices.

<!-- END:nextjs-agent-rules -->

Read CLAUDE.md and the approved phase instructions before changes. Never advance phases without owner approval.

## Chatbot provider — owner decision, 2026-12-09

The chatbot uses Anthropic (Claude) via the Anthropic API, called only from server-side routes. Keep provider/model selection behind an adapter and configuration. The owner approved agency ownership and Claude Sonnet 5.5 (`claude-sonnet-5-5`). Testing and visitor usage share a single USD 150 calendar-month cap; there is no separate testing allowance. Private budget alerts go to wsabria@theaxisagency.com; visitor handoffs use info@yourcnastory.org. Phase 6 implementation is mock-first; credentials must never enter chat, Git or client bundles.
