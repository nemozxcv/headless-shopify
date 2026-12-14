import { spawnSync } from 'node:child_process';
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  rmSync,
} from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const packageRoot = resolve(scriptDirectory, '..');
const repositoryRoot = resolve(packageRoot, '../..');

function copyRequired(source, destination) {
  if (!existsSync(source)) {
    throw new Error(`Required file was not found: ${source}`);
  }
  copyFileSync(source, destination);
}

function runPnpm(args) {
  const result = spawnSync('pnpm', args, {
    cwd: packageRoot,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });

  if (result.error) {
    throw result.error;
  }

  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

function build() {
  const distDirectory = resolve(packageRoot, 'dist');
  rmSync(distDirectory, { recursive: true, force: true });

  runPnpm([
    'exec',
    'tsup',
    'bundle/index.ts',
    'bundle/rsc.tsx',
    'bundle/no-external.ts',
    'bundle/internal.ts',
  ]);

  mkdirSync(distDirectory, { recursive: true });
  const packageAgentFile = resolve(packageRoot, 'AGENTS.package.md');
  copyRequired(packageAgentFile, resolve(distDirectory, 'CLAUDE.md'));
  copyRequired(packageAgentFile, resolve(distDirectory, 'AGENTS.md'));
}

function prepare() {
  copyRequired(resolve(repositoryRoot, 'README.md'), resolve(packageRoot, 'README.md'));
  copyRequired(resolve(repositoryRoot, 'CHANGELOG.md'), resolve(packageRoot, 'CHANGELOG.md'));
  build();
}

function prepack() {
  copyRequired(
    resolve(packageRoot, 'AGENTS.package.md'),
    resolve(packageRoot, 'CLAUDE.md'),
  );
}

function postpack() {
  rmSync(resolve(packageRoot, 'CLAUDE.md'), { force: true });
}

function postpublish() {
  rmSync(resolve(packageRoot, 'README.md'), { force: true });
  rmSync(resolve(packageRoot, 'CHANGELOG.md'), { force: true });
}

const action = process.argv[2];

try {
  switch (action) {
    case 'build':
      build();
      break;
    case 'prepare':
      prepare();
      break;
    case 'prepack':
      prepack();
      break;
    case 'postpack':
      postpack();
      break;
    case 'postpublish':
      postpublish();
      break;
    default:
      throw new Error(
        'Usage: node scripts/cross-platform.mjs <build|prepare|prepack|postpack|postpublish>',
      );
  }
} catch (error) {
  console.error(`[cross-platform] ${error.message}`);
  process.exit(1);
}
