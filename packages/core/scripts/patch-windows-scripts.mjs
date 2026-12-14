import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const packageJsonPath = resolve(scriptDirectory, '../package.json');

const packageJson = JSON.parse(readFileSync(packageJsonPath, 'utf8'));
packageJson.scripts ??= {};

// Preserve all package metadata and unrelated scripts; replace only lifecycle
// commands that previously depended on Unix cp/rm utilities.
packageJson.scripts.build = 'node scripts/cross-platform.mjs build';
packageJson.scripts.prepare = 'node scripts/cross-platform.mjs prepare';
packageJson.scripts.prepack = 'node scripts/cross-platform.mjs prepack';
packageJson.scripts.postpack = 'node scripts/cross-platform.mjs postpack';
packageJson.scripts.postpublish = 'node scripts/cross-platform.mjs postpublish';

writeFileSync(packageJsonPath, `${JSON.stringify(packageJson, null, 2)}\n`, 'utf8');
console.log('Updated packages/core/package.json with cross-platform lifecycle scripts.');
