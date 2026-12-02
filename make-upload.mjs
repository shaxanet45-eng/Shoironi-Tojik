// Builds the clean folder `shoironai-upload` for GitHub/Render from the project.
// Only the files listed here are copied, so .env and other private files can't get in.
// Run again after every change:  node make-upload.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(HERE, "shoironai");
const OUT = path.join(HERE, "shoironai-upload");
const { POETS } = await import(new URL("./shoironai/public/poets.js", import.meta.url));

const files = ["server.js", "package.json", "render.yaml", "README.md", ".gitignore", ".env.example", ...POETS.map((p) => "poets/" + p.file)];
for (const f of fs.readdirSync(path.join(SRC, "public"))) {
  if (/^[a-z0-9-]+\.(html|js|css|txt|svg|png|jpg|ico)$/i.test(f)) files.push("public/" + f);
}

// Stop if a secret from .env (or anything that looks like a key) is in a file to be copied.
const envFile = path.join(SRC, ".env");
const secrets = fs.existsSync(envFile)
  ? fs.readFileSync(envFile, "utf8").split(/\r?\n/).map((l) => l.match(/^\s*[A-Z0-9_]*KEY\s*=\s*["']?([^"'\s]{8,})/)?.[1]).filter(Boolean)
  : [];
for (const f of files) {
  const text = fs.readFileSync(path.join(SRC, f), "utf8");
  if (secrets.some((s) => text.includes(s)) || /AIza[\w-]{30,}|sk-[\w-]{20,}/.test(text)) {
    console.error(`STOP: ${f} contains a secret key. Nothing was copied.`);
    process.exit(1);
  }
}

// Replace only a folder this script made itself.
const MARK = path.join(HERE, ".shoironai-upload-made");
if (fs.existsSync(OUT) && !fs.existsSync(MARK)) {
  console.error("STOP: shoironai-upload already exists and was not made by this script.");
  process.exit(1);
}
fs.writeFileSync(MARK, "shoironai-upload was made by make-upload.mjs\n");
fs.rmSync(OUT, { recursive: true, force: true });
for (const f of files) {
  fs.mkdirSync(path.dirname(path.join(OUT, f)), { recursive: true });
  fs.copyFileSync(path.join(SRC, f), path.join(OUT, f));
}
console.log(`OK: ${files.length} files, ${POETS.length} poets, no keys -> ${OUT}`);
