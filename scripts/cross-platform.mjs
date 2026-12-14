#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

function usage() {
  console.error('Usage: node cross-platform.mjs <clean|remove|copy> <path...>');
  process.exit(2);
}

const [operation, ...args] = process.argv.slice(2);
if (!operation || args.length === 0) usage();

const resolveFromCwd = (value) => path.resolve(process.cwd(), value);

function copyOne(sourceArg, destinationArg) {
  const source = resolveFromCwd(sourceArg);
  const destination = resolveFromCwd(destinationArg);
  if (!fs.existsSync(source)) {
    throw new Error(`Copy source does not exist: ${sourceArg}`);
  }

  const destinationIsDirectory = fs.existsSync(destination)
    ? fs.statSync(destination).isDirectory()
    : /[\\/]$/.test(destinationArg) || destinationArg === '.' || destinationArg === '..';
  const target = destinationIsDirectory
    ? path.join(destination, path.basename(source))
    : destination;

  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.cpSync(source, target, { recursive: true, force: true });
}

try {
  switch (operation) {
    case 'clean':
    case 'remove':
      for (const target of args) {
        fs.rmSync(resolveFromCwd(target), { recursive: true, force: true });
      }
      break;
    case 'copy': {
      if (args.length < 2) usage();
      if (args.length === 2) {
        copyOne(args[0], args[1]);
      } else {
        const destination = args.at(-1);
        const sources = args.slice(0, -1);
        const destinationPath = resolveFromCwd(destination);
        fs.mkdirSync(destinationPath, { recursive: true });
        for (const source of sources) copyOne(source, destination);
      }
      break;
    }
    default:
      usage();
  }
} catch (error) {
  console.error(`[cross-platform] ${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
}
