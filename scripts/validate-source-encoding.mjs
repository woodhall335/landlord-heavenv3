import fs from 'node:fs';
import path from 'node:path';
import { TextDecoder } from 'node:util';

// Works in deployment checkouts where .git has been removed by .vercelignore.
const roots = process.argv.slice(2);
const targets = roots.length ? roots : ['src', 'scripts', 'config', 'package.json', 'next.config.mjs'];
const extensions = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.json', '.yaml', '.yml', '.css', '.hbs']);
const decoder = new TextDecoder('utf-8', { fatal: true });
let checked = 0;
const invalid = [];

function inspect(target) {
  const stat = fs.lstatSync(target);
  if (stat.isSymbolicLink()) return;
  if (stat.isDirectory()) {
    for (const entry of fs.readdirSync(target).sort()) {
      if (['node_modules', '.git', '.next'].includes(entry)) continue;
      inspect(path.join(target, entry));
    }
    return;
  }
  if (!extensions.has(path.extname(target).toLowerCase())) return;
  checked++;
  try {
    decoder.decode(fs.readFileSync(target));
  } catch (error) {
    if (error.code !== 'ERR_ENCODING_INVALID_ENCODED_DATA') throw error;
    invalid.push(path.relative(process.cwd(), target));
  }
}

try {
  for (const target of targets) inspect(target);
  if (invalid.length) {
    console.error('Invalid UTF-8 source files. Save these files as UTF-8 before building:');
    invalid.forEach(file => console.error(`  ${file}`));
    process.exitCode = 1;
  } else {
    console.log(`Validated UTF-8 encoding in ${checked} source/config files.`);
  }
} catch (error) {
  console.error(`Source encoding validation failed: ${error.message}`);
  process.exitCode = 1;
}
