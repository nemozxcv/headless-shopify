SHOPIFY VISUAL OS — WINDOWS WORKSPACE SCRIPT FIX

Extract this ZIP into the monorepo root (the folder containing pnpm-workspace.yaml).

Then run PowerShell:

  fnm use 26
  node .\scripts\patch-windows-workspace-scripts.mjs

The patcher scans workspace package.json files, excluding generated folders, and replaces
Unix rm/cp commands in package scripts with the included cross-platform Node helper.
It preserves all other package.json fields and only writes manifests whose script values change.

Review changes:

  git diff -- packages

Then retry installation:

  pnpm install
  pnpm --filter demo exec tsc --noEmit
  pnpm dev

This patch does not modify application source files, Shopify credentials, or .env.local.
Keep a backup or Git commit before applying it. Review the modified package manifests before
committing the changes. The patcher handles common rm -rf, rm, and cp commands in && chains;
if installation reveals another unsupported shell utility, inspect that exact package script
and extend the helper deliberately rather than masking the error.
