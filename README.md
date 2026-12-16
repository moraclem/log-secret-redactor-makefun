# Fastest Log Secret Redactor

[![make.fun · u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)
[![rank](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/moraclem/log-secret-redactor-makefun/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)
[![reward](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/moraclem/log-secret-redactor-makefun/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)

Masks API keys, email addresses and card numbers in a log file, in that
order, leaving every other byte exactly as it was.

The trick is mostly avoiding work. The file is read as a latin1 string,
so each byte is one character: non-ASCII UTF-8 bytes pass through
unchanged and the string stays in V8's fast one-byte form. Keys and
cards are single regex replaces. Emails are the expensive pattern for a
regex — it retries at almost every word character — so that pass is
anchored on `@` instead: for each `@`, walk left over local-part
characters and right over domain characters, then take the rightmost
dot with two letters after it, mirroring where the greedy pattern would
backtrack to. Output is built from slices of the original text, so
nothing outside a match is ever re-encoded or reformatted.

Run it with `node main.ts`; it reads the single `.in` file from
`/input` (or `$MAKEFUN_INPUT_DIR`) and writes the matching `.out` file
to `/output` (or `$MAKEFUN_OUTPUT_DIR`).
