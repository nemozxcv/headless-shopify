#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const helperRelativeFromRoot = 'scripts/cross-platform.mjs';
const ignoredDirectories = new Set([
  '.git', '.next', '.turbo', 'coverage', 'dist', 'node_modules', 'out', 'build',
]);

function walk(directory, files = []) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!ignoredDirectories.has(entry.name)) walk(path.join(directory, entry.name), files);
    } else if (entry.isFile() && entry.name === 'package.json') {
      files.push(path.join(directory, entry.name));
    }
  }
  return files;
}

function splitCommandChain(value) {
  return value.split(/(\s*&&\s*)/g);
}

function rewriteCommandSegment(segment, helperPath) {
  const leadingWhitespace = segment.match(/^\s*/)?.[0] ?? '';
  const command = segment.slice(leadingWhitespace.length);
  const cleanMatch = command.match(/^rm\s+(?:-rf|-fr|-r|-f)\s+(.+)$/);
  if (cleanMatch) {
    return `${leadingWhitespace}node "${helperPath}" clean ${cleanMatch[1]}`;
  }

  const removeMatch = command.match(/^rm\s+(.+)$/);
  if (removeMatch) {
    return `${leadingWhitespace}node "${helperPath}" remove ${removeMatch[1]}`;
  }

  const copyMatch = command.match(/^cp\s+(.+)$/);
  if (copyMatch) {
    return `${leadingWhitespace}node "${helperPath}" copy ${copyMatch[1]}`;
  }

  return segment;
}

function rewriteScript(value, helperPath) {
  return splitCommandChain(value)
    .map((part, index) => index % 2 === 0 ? rewriteCommandSegment(part, helperPath) : part)
    .join('');
}

const manifests = walk(root);
const changed = [];
const skipped = [];

for (const manifestPath of manifests) {
  let manifest;
  try {
    manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  } catch (error) {
    skipped.push(`${path.relative(root, manifestPath)} (invalid JSON)`);
    continue;
  }

  if (!manifest.scripts || typeof manifest.scripts !== 'object') continue;

  const packageDirectory = path.dirname(manifestPath);
  const relativeRoot = path.relative(packageDirectory, root).split(path.sep).join('/') || '.';
  const helperPath = relativeRoot === '.'
    ? helperRelativeFromRoot
    : `${relativeRoot}/${helperRelativeFromRoot}`;
  let didChange = false;

  for (const [scriptName, scriptValue] of Object.entries(manifest.scripts)) {
    if (typeof scriptValue !== 'string') continue;
    const updated = rewriteScript(scriptValue, helperPath);
    if (updated !== scriptValue) {
      manifest.scripts[scriptName] = updated;
      didChange = true;
      console.log(`  ${path.relative(root, manifestPath)} → ${scriptName}`);
    }
  }

  if (didChange) {
    fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
    changed.push(path.relative(root, manifestPath));
  }
}

if (changed.length === 0) {
  console.log('No remaining rm/cp shell commands were found in workspace package scripts.');
} else {
  console.log(`\nUpdated ${changed.length} package.json file(s):`);
  for (const file of changed) console.log(`  - ${file}`);
}
if (skipped.length) {
  console.log('\nSkipped manifests:');
  for (const file of skipped) console.log(`  - ${file}`);
}
console.log('\nWindows compatibility patch complete. Review the changed manifests before committing.');
