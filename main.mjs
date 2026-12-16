import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

// The whole log is handled as a latin1 string: each input byte becomes one
// character, so multi-byte UTF-8 sequences ride through untouched while
// every character the three patterns care about is plain ASCII.
const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const name = readdirSync(inDir).find((f) => f.endsWith('.in'));
let text = readFileSync(inDir + '/' + name, 'latin1');

// Pass 1: API keys. The two-letter prefixes share their second letter, so
// one alternation branch covers both.
text = text.replace(/[sp]k_[A-Za-z0-9_-]{12,}|mfk_[A-Za-z0-9_-]{12,}/g, '[KEY]');

// Character classes for the email pass, as lookup tables.
const localOk = new Uint8Array(256);
const domainOk = new Uint8Array(256);
const letterOk = new Uint8Array(256);
for (let c = 0; c < 256; c++) {
  const alnum =
    (c >= 48 && c <= 57) || (c >= 65 && c <= 90) || (c >= 97 && c <= 122);
  if (alnum || c === 46 || c === 95 || c === 37 || c === 43 || c === 45) {
    localOk[c] = 1;
  }
  if (alnum || c === 46 || c === 45) domainOk[c] = 1;
  if ((c >= 65 && c <= 90) || (c >= 97 && c <= 122)) letterOk[c] = 1;
}

// Pass 2: emails, anchored on '@' instead of a regex. A local part can
// never contain '@', so each candidate match belongs to exactly one '@':
// walk left over local-part characters (never before the point where the
// previous match ended), walk right over domain characters, then settle
// on the rightmost dot that still has two letters after it, which is
// where the greedy domain part of the pattern backtracks to. The output
// is accumulated as a rope of slices between matches.
{
  let out = '';
  let copied = 0;
  let resume = 0;
  const n = text.length;
  let at = text.indexOf('@', resume);
  while (at !== -1) {
    let start = at;
    while (start > resume && localOk[text.charCodeAt(start - 1)]) start--;
    let end = -1;
    if (start < at) {
      let runEnd = at + 1;
      while (runEnd < n && domainOk[text.charCodeAt(runEnd)]) {
        runEnd++;
      }
      let dot = text.lastIndexOf('.', runEnd - 1);
      while (dot >= at + 2) {
        if (
          dot + 2 < n &&
          letterOk[text.charCodeAt(dot + 1)] &&
          letterOk[text.charCodeAt(dot + 2)]
        ) {
          end = dot + 3;
          while (end < n && letterOk[text.charCodeAt(end)]) end++;
          break;
        }
        dot = text.lastIndexOf('.', dot - 1);
      }
    }
    if (end === -1) {
      at = text.indexOf('@', at + 1);
    } else {
      out += text.slice(copied, start) + '[EMAIL]';
      copied = end;
      resume = end;
      at = text.indexOf('@', resume);
    }
  }
  if (out) text = out + text.slice(copied);
}

// Pass 3: card numbers, digit groups spelled out one digit at a time.
text = text.replace(
  /\b\d\d\d\d[- ]?\d\d\d\d[- ]?\d\d\d\d[- ]?\d\d\d\d\b/g,
  '[CARD]',
);

writeFileSync(outDir + '/' + name.slice(0, -3) + '.out', text, 'latin1');
