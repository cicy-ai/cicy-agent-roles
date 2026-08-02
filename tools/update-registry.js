#!/usr/bin/env node
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const [slug, asset] = process.argv.slice(2);
if (!slug || !asset) {
  process.stderr.write('usage: update-registry.js <slug> <asset.tar.gz>\n');
  process.exit(2);
}
const manifest = JSON.parse(fs.readFileSync(path.join('roles', slug, 'manifest.json'), 'utf8'));
const bytes = fs.readFileSync(asset);
const registryPath = 'registry.json';
const registry = JSON.parse(fs.readFileSync(registryPath, 'utf8'));
const entry = {
  ...manifest,
  sha256: crypto.createHash('sha256').update(bytes).digest('hex'),
  size: bytes.length,
  download_url: `https://github.com/cicy-ai/cicy-agent-roles/releases/download/${slug}-v${manifest.version}/${slug}-${manifest.version}.tar.gz`
};
registry.roles = (registry.roles || []).filter(role => role.slug !== slug);
registry.roles.push(entry);
registry.roles.sort((a, b) => a.slug.localeCompare(b.slug));
registry.updated_at = new Date().toISOString();
fs.writeFileSync(registryPath, JSON.stringify(registry, null, 2) + '\n');
process.stdout.write(`${slug}@${manifest.version} ${entry.sha256}\n`);
