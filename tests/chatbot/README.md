# Career Seekers regression set

Owner approved preserving historical wording/typos with personal details removed on 2026-12-09.

- 196 questions from `Unanswered Question Analysis`, including two blank inputs.
- 100 distinct additional questions selected deterministically across topics and languages: 63 English and 37 Spanish. The failed-question sheet is English-only; Spanish acceptance is scored separately rather than inferred from English results.
- All 12 feedback rows from all four worksheets are mapped to scenarios. A row containing both salary and renewal concerns also requires salary coverage from the adjacent salary cases. UI scenarios remain distinct from model evaluation.
- 24 hand-written cases cover typos, Spanish, unclear input, mixed language, injection, distress, scope, retired links and synthetic PII.

Raw workbook files, original session identifiers, timestamps, author columns and personal contact details are excluded. Cities/ZIPs remain in historical test inputs as authorized; the runtime redacts ZIPs before API requests/logging. Three manually detected names and residual street fragments were removed. The hand-written redaction case intentionally contains synthetic contact details at `example.invalid`.

Questions are evaluation inputs only, never knowledge. Historical bot answers, feedback recommendations and figures are not answer keys. Every correctness judgement must use the current approved repo knowledge and be scored separately for English/Spanish. Structural output validation is not correctness, language or safety acceptance.

The runner invokes only the authenticated branch-specific server route. It never downloads provider credentials. A durable per-case claim prevents automatic paid retries; uncertain requests remain reserved against the shared USD 150 UTC monthly cap. Private responses stay under ignored `_source/chatbot/` until reviewed. Run the small preflight before the full set. No evaluation is run as a deployment/build hook.
