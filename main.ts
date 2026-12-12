// Ember Archive hand-in program: validates the entry up front, copies
// game/ and screenshots/ into the output directory and writes
// dossier.json with the kit's buildDossier. Runs on Node 22 standard
// library only; MAKEFUN_OUTPUT_DIR stands in for /output outside the
// grader. Two runs write identical bytes.

import { cpSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError } from "./vendor/makefun-game.ts";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// Fail before copying anything if a required piece of the entry is
// missing, naming every missing path so the gap is obvious instead of
// surfacing halfway through the copy or inside buildDossier.
function validateEntry(): void {
  const required: Array<{ path: string; kind: "file" | "directory" }> = [
    { path: join(repoRoot, "game"), kind: "directory" },
    { path: join(repoRoot, "game", "index.html"), kind: "file" },
    { path: join(repoRoot, "screenshots"), kind: "directory" },
  ];
  const missing: string[] = [];
  for (const entry of required) {
    let ok = false;
    try {
      const stats = statSync(entry.path);
      ok = entry.kind === "file" ? stats.isFile() : stats.isDirectory();
    } catch {
      ok = false;
    }
    if (!ok) missing.push(entry.path + " (expected " + entry.kind + ")");
  }
  if (!missing.length) {
    const shots = readdirSync(join(repoRoot, "screenshots"))
      .filter((name) => name.toLowerCase().endsWith(".jpg"));
    if (!shots.length) {
      missing.push(join(repoRoot, "screenshots") + " (no .jpg screenshots inside)");
    }
  }
  if (missing.length) {
    throw new Error(
      "entry is incomplete; missing: " + missing.join("; ") +
      " — nothing was copied",
    );
  }
}

function copyTreeIntoOutput(name: string): void {
  cpSync(join(repoRoot, name), join(outputDir, name), {
    recursive: true,
    dereference: false,
  });
}

function main(): void {
  validateEntry();
  mkdirSync(outputDir, { recursive: true });
  copyTreeIntoOutput("game");
  copyTreeIntoOutput("screenshots");
  const dossier = buildDossier(repoRoot, CAPS);
  writeFileSync(join(outputDir, "dossier.json"), dossier);
  console.log("Ember Archive handed in: game/, screenshots/ and dossier.json (" +
    dossier.length + " bytes) written to " + outputDir);
}

try {
  main();
} catch (error) {
  if (error instanceof DossierError) {
    console.error("Dossier error: " + error.message);
  } else {
    console.error("Hand-in failed: " + (error instanceof Error ? error.message : String(error)));
  }
  process.exitCode = 1;
}
