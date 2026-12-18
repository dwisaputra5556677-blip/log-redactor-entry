import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const KEY = /sk-[A-Za-z0-9]{16,}/g;
const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const CARD = /\d{16}/g;

const DIGIT = /\d/;

function redact(text) {
  // Ordered passes: keys first, then emails, then 16-digit card runs.
  // Cheap substring guards skip a regex pass entirely when it cannot match.
  if (text.includes('sk-')) text = text.replace(KEY, '[KEY]');
  if (text.includes('@')) text = text.replace(EMAIL, '[EMAIL]');
  if (DIGIT.test(text)) text = text.replace(CARD, '[CARD]');
  return text;
}

mkdirSync('/output', { recursive: true });
for (const name of readdirSync('/input')) {
  if (!name.endsWith('.in')) continue;
  const id = name.slice(0, -3);
  // latin1 maps bytes 0-255 one-to-one, so untouched bytes (newlines,
  // unicode, even invalid UTF-8) round-trip byte-exactly.
  const text = readFileSync(join('/input', name), 'latin1');
  writeFileSync(join('/output', `${id}.out`), redact(text), 'latin1');
}
