#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const dir = path.resolve(process.argv[2] || '');
const outDir = path.resolve(process.argv[3] || 'dist');
if (!process.argv[2]) {
  process.stderr.write('usage: pack-role.js roles/<slug> [out-dir]\n');
  process.exit(2);
}
const manifest = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8'));
fs.mkdirSync(outDir, { recursive: true });
const output = path.join(outDir, `${manifest.slug}-${manifest.version}.tar.gz`);
const files = ['manifest.json', 'meta.yaml', 'role.md', 'role.zh.md', 'system.md'];
const result = spawnSync('tar', ['-czf', output, '-C', dir, ...files], { stdio: 'inherit' });
if (result.status !== 0) process.exit(result.status || 1);
process.stdout.write(output + '\n');
