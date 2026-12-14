import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  DEFAULT_DESIGN_SYSTEM,
  normalizeDesignSystem,
  type DesignSystem,
} from "./design-system";

const dataDirectory = path.join(process.cwd(), ".data");
const designSystemFile = path.join(dataDirectory, "design-system.json");

export async function getDesignSystem(): Promise<DesignSystem> {
  try {
    const raw = await readFile(designSystemFile, "utf8");
    return normalizeDesignSystem(JSON.parse(raw));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return DEFAULT_DESIGN_SYSTEM;
    console.error("Unable to read global design system; using defaults.", error);
    return DEFAULT_DESIGN_SYSTEM;
  }
}

export async function saveDesignSystem(input: unknown): Promise<DesignSystem> {
  await mkdir(dataDirectory, { recursive: true });
  const normalized = normalizeDesignSystem(input);
  normalized.updatedAt = new Date().toISOString();
  const temporaryFile = `${designSystemFile}.${randomUUID()}.tmp`;
  await writeFile(temporaryFile, `${JSON.stringify(normalized, null, 2)}\n`, "utf8");
  await rename(temporaryFile, designSystemFile);
  return normalized;
}

export async function resetDesignSystem(): Promise<DesignSystem> {
  return saveDesignSystem(DEFAULT_DESIGN_SYSTEM);
}
