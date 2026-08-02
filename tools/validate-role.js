#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const dir = path.resolve(process.argv[2] || '');
const errors = [];
const required = ['manifest.json', 'meta.yaml', 'role.md', 'role.zh.md', 'system.md'];
if (!process.argv[2]) {
  process.stderr.write('usage: validate-role.js roles/<slug>\n');
  process.exit(2);
}
for (const file of required) if (!fs.existsSync(path.join(dir, file))) errors.push(`missing ${file}`);
let manifest = {};
try { manifest = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8')); }
catch (error) { errors.push(`invalid manifest.json: ${error.message}`); }
const slug = path.basename(dir);
if (manifest.slug !== slug) errors.push(`manifest.slug must equal directory name ${slug}`);
if (!/^[a-z][a-z0-9-]{1,62}$/.test(manifest.slug || '')) errors.push('invalid slug');
if (!/^\d+\.\d+\.\d+$/.test(manifest.version || '')) errors.push('invalid semver version');
for (const key of ['name', 'name_zh', 'description', 'description_zh']) {
  if (!String(manifest[key] || '').trim()) errors.push(`manifest missing ${key}`);
}
if (!Array.isArray(manifest.tags) || !manifest.tags.length) errors.push('manifest tags must be non-empty');
if (JSON.stringify(manifest.files) !== JSON.stringify(['meta.yaml', 'role.md', 'role.zh.md', 'system.md'])) errors.push('manifest files must be the standard four files');

if (fs.existsSync(path.join(dir, 'meta.yaml'))) {
  const meta = fs.readFileSync(path.join(dir, 'meta.yaml'), 'utf8');
  if (!/^profile:\s*assistant\s*$/m.test(meta)) errors.push('meta.yaml profile must be assistant');
  if (!/^tools:\s*\[[^\]]+\]\s*$/m.test(meta)) errors.push('meta.yaml tools must be non-empty');
  for (const key of ['name:', 'name_zh:', 'greeting:', 'greeting_zh:']) if (!meta.includes(key)) errors.push(`meta.yaml missing ${key.slice(0, -1)}`);
}
for (const file of ['role.md', 'role.zh.md', 'system.md']) {
  if (!fs.existsSync(path.join(dir, file))) continue;
  const text = fs.readFileSync(path.join(dir, file), 'utf8').trim();
  if (text.length < 40) errors.push(`${file} is too short`);
  if (/\bTODO\b|待填写|replace me/.test(text)) errors.push(`${file} contains placeholder text`);
  if (/(?:sk-|ga_|cicy_)[A-Za-z0-9_-]{12,}|AccessKey/i.test(text)) errors.push(`${file} may contain a credential`);
}
if (errors.length) {
  process.stderr.write(`invalid ${slug}:\n- ${errors.join('\n- ')}\n`);
  process.exit(1);
}
process.stdout.write(`valid ${slug}@${manifest.version}\n`);
