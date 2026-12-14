import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const manifestPath = path.resolve("apps/demo/package.json");
let manifest;
try {
  manifest = JSON.parse(await readFile(manifestPath, "utf8"));
} catch (error) {
  console.error(`Could not read ${manifestPath}. Run this script from the puck-main project root.`, error);
  process.exit(1);
}

manifest.dependencies ??= {};
manifest.devDependencies ??= {};
manifest.scripts ??= {};

Object.assign(manifest.dependencies, {
  "better-auth": "^1.7.30",
  "@better-auth/drizzle-adapter": "^1.7.30",
  "@next/env": "^16.4.6",
  "drizzle-orm": "^0.45.4",
  pg: "^8.23.1",
});

Object.assign(manifest.devDependencies, {
  "drizzle-kit": "^0.31.11",
  "@types/pg": "^8.23.1",
});

Object.assign(manifest.scripts, {
  "db:generate": "drizzle-kit generate --config=drizzle.config.ts",
  "db:migrate": "drizzle-kit migrate --config=drizzle.config.ts",
  "db:push": "drizzle-kit push --config=drizzle.config.ts",
});

await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
console.log("Phase 8 dependencies and database scripts added to apps/demo/package.json.");
console.log("Next run: pnpm install");
