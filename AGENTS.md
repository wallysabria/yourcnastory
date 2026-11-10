<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `dist/docs/` before writing any code. Heed deprecation notices.

<!-- END:nextjs-agent-rules -->

Read CLAUDE.md and the approved phase instructions before changes. Never advance phases without owner approval.

## Chatbot provider — owner decision, 2026-11-10

The chatbot uses OpenAI (GPT) via the OpenAI API, called only from server-side routes. Keep provider/model selection behind an adapter and configuration. OpenAI account ownership and model choice require owner confirmation before live calls. Phase 6 implementation is mock-first; credentials must never enter chat, Git or client bundles.
