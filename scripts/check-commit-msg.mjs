#!/usr/bin/env node
import { readFileSync } from 'node:fs';

const msgFile = process.argv[2];
if (!msgFile) {
  console.error('Usage: check-commit-msg.mjs <commit-msg-file>');
  process.exit(1);
}

const msg = readFileSync(msgFile, 'utf8').trim();

// Strip comment lines (lines starting with #)
const lines = msg.split('\n').filter((l) => !l.startsWith('#'));
const subject = lines[0] ?? '';

const TYPES = ['feat', 'fix', 'chore', 'docs', 'style', 'refactor', 'test', 'ci', 'build', 'perf', 'revert'];

// Format: type(scope): message
// scope is required; use (*) for global changes
const FORMAT = /^([a-z]+)\(([^)]+)\): .+/;

const errors = [];

// 1. Must match conventional commit format with scope
if (!FORMAT.test(subject)) {
  errors.push(
    `Invalid format: "${subject}"\n` +
    `  Expected: type(scope): message\n` +
    `  Example:  feat(core): add bridge timeout config\n` +
    `  Example:  chore(*): update all dependencies`,
  );
}

// 2. Type must be one of the allowed types
const typeMatch = subject.match(/^([a-z]+)\(/);
if (typeMatch && !TYPES.includes(typeMatch[1])) {
  errors.push(
    `Unknown type: "${typeMatch[1]}"\n` +
    `  Allowed: ${TYPES.join(', ')}`,
  );
}

// 3. No middle dots or separator lines anywhere in the message
const MIDDLE_DOT = /[·•·‧⋅]/u;
const SEPARATOR = /^[-=*_]{3,}$/;

for (const [i, line] of lines.entries()) {
  if (MIDDLE_DOT.test(line)) {
    errors.push(`Line ${i + 1} contains a middle dot: "${line}"`);
  }
  if (SEPARATOR.test(line.trim())) {
    errors.push(`Line ${i + 1} looks like a separator line: "${line}"`);
  }
}

// 4. Message must be English only (no Korean/Japanese/Chinese/etc.)
const NON_ASCII_WORD = /[\u1100-\u11FF\u3040-\u30FF\u3400-\u4DBF\u4E00-\u9FFF\uAC00-\uD7AF]/u;
if (NON_ASCII_WORD.test(subject)) {
  errors.push(`Subject must be in English: "${subject}"`);
}

if (errors.length > 0) {
  console.error('\n✗ Commit message rejected:\n');
  for (const e of errors) {
    console.error(`  • ${e}\n`);
  }
  process.exit(1);
}

process.exit(0);
