import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

test('accepts UTF-8 punctuation and rejects Windows-encoded source without needing Git', () => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'lh-source-encoding-'));
  const script = fileURLToPath(new URL('./validate-source-encoding.mjs', import.meta.url));
  const filename = path.join(folder, 'example.tsx');
  try {
    fs.writeFileSync(filename, 'const text = "\u00a3 rent \u2013 guide \u00b7 evidence";\n', 'utf8');
    assert.equal(spawnSync(process.execPath, [script, folder], { encoding: 'utf8' }).status, 0);
    for (const byte of [0x96, 0xb7]) {
      fs.writeFileSync(filename, Buffer.from([0x2f, 0x2f, 0x20, byte, 0x0a]));
      const result = spawnSync(process.execPath, [script, folder], { encoding: 'utf8' });
      assert.equal(result.status, 1);
      assert.match(result.stderr, /example\.tsx/);
      assert.match(result.stderr, /Invalid UTF-8/);
    }
  } finally {
    fs.unlinkSync(filename);
    fs.rmdirSync(folder);
  }
});
