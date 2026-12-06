// main.ts — hands the game in. Copies game/ and screenshots/ from this
// repository into the output directory and writes output/dossier.json with
// buildDossier from vendor/makefun-game.ts. Node 22, standard library only.
import { chmodSync, copyFileSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)));

function pickOutputDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv && fromEnv.length > 0) return resolve(fromEnv);
  // The grader hands us a writable /output; fall back to a repo output/
  // directory when /output cannot be used (local runs without the env var).
  try {
    mkdirSync("/output", { recursive: true });
    return "/output";
  } catch {
    return join(repoRoot, "output");
  }
}

function clearOutputDir(dir: string): void {
  // Never remove the output directory itself: on the grader it is a
  // root-owned mount point. Clear only the entries inside it.
  mkdirSync(dir, { recursive: true });
  for (const name of readdirSync(dir)) {
    rmSync(join(dir, name), { recursive: true, force: true });
  }
}

function copyTree(sourceDir: string, targetDir: string): void {
  mkdirSync(targetDir, { recursive: true });
  chmodSync(targetDir, 0o755);
  const names = readdirSync(sourceDir).sort();
  for (const name of names) {
    const source = join(sourceDir, name);
    const target = join(targetDir, name);
    const info = statSync(source);
    if (info.isDirectory()) {
      copyTree(source, target);
    } else if (info.isFile()) {
      copyFileSync(source, target);
      chmodSync(target, 0o644);
    }
  }
}

function countOutputEntries(dir: string): number {
  let count = 0;
  for (const name of readdirSync(dir)) {
    const entry = join(dir, name);
    count += statSync(entry).isDirectory() ? countOutputEntries(entry) + 1 : 1;
  }
  return count;
}

function main(): void {
  const outDir = pickOutputDir();
  clearOutputDir(outDir);
  copyTree(join(repoRoot, "game"), join(outDir, "game"));
  copyTree(join(repoRoot, "screenshots"), join(outDir, "screenshots"));
  const dossier = buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
  });
  const dossierPath = join(outDir, "dossier.json");
  writeFileSync(dossierPath, dossier);
  chmodSync(dossierPath, 0o644);
  // Self-check: rebuilding the dossier from the written output must give
  // byte-identical bytes, so a second run can never drift from the first.
  const rebuilt = buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
  });
  if (!Buffer.from(dossier).equals(Buffer.from(rebuilt))) {
    throw new Error("dossier self-check failed: rebuilt dossier differs");
  }
  console.log(`wrote ${outDir}/dossier.json (${dossier.length} bytes, ${countOutputEntries(outDir)} output entries)`);
}

main();
