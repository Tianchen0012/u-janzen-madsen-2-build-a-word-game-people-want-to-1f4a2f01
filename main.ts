// TIDEWORDS hand-in: copies game/ and screenshots/ from beside this file
// into /output (or MAKEFUN_OUTPUT_DIR outside the grader) and writes
// /output/dossier.json with the vendored make.fun dossier library.
// Node 22, standard library only; run it from the repository root:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Owner-verified 2026-12-04: dossier.json written, game + screenshots complete.
import { closeSync, cpSync, existsSync, lstatSync, mkdirSync, openSync, readdirSync, readSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError, DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES } from "./vendor/makefun-game.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The caps the gate enforces: the dossier text cap shapes the bytes, the
// rest refuse an entry the scorer would refuse outright.
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, "game"), join(out, "game"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });
}

try {
  writeFileSync(join(out, "dossier.json"), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(refusalReport(out, err));
  process.exitCode = 1;
}

/** Every refusal buildDossier would make of the copied tree, one line each:
 *  game/ over its file/byte/path caps, a missing index.html, or screenshots/
 *  over its count/size/format caps. buildDossier stops at its first refusal;
 *  this lists them all so a local run shows the whole picture at once. */
function refusalReport(dir, err) {
  const found = [];
  const n = (v) => v.toLocaleString("en-US");
  const gameDir = join(dir, "game");
  const shotsDir = join(dir, "screenshots");

  let entries = 0;
  let bytes = 0;
  let indexBytes = -1;
  const walk = (path) => {
    for (const e of readdirSync(path, { withFileTypes: true })) {
      const full = join(path, e.name);
      const rel = full.slice(gameDir.length + 1);
      if (Buffer.byteLength(rel) > 1000) found.push(`dossier cap: game/${rel} is a path over 1000 bytes`);
      entries += 1;
      const st = lstatSync(full);
      if (st.isDirectory()) walk(full);
      else if (st.isFile()) {
        bytes += st.size;
        if (rel === "index.html") indexBytes = st.size;
      } else found.push(`dossier: game/${rel} is a link or special file (game/ holds plain files only)`);
    }
  };
  try {
    walk(gameDir);
  } catch {
    found.push("dossier: game/ cannot be read");
  }
  if (entries > 993) found.push(`dossier cap: game/ has ${n(entries)} files and directories (max 993)`);
  if (bytes > 50331648) found.push(`dossier cap: game/ is ${n(bytes)} bytes (max 48 MiB)`);
  if (indexBytes === -1) found.push("dossier: game/index.html is missing");
  else if (indexBytes > 1048576) found.push(`dossier cap: game/index.html is ${n(indexBytes)} bytes (max 1 MiB)`);

  try {
    const shots = readdirSync(shotsDir, { withFileTypes: true })
      .filter((e) => e.isFile() && !e.name.startsWith("."))
      .map((e) => e.name)
      .sort();
    if (shots.length === 0) found.push("dossier: screenshots/ holds no image");
    if (shots.length > 4) found.push(`dossier cap: screenshots/ has ${n(shots.length)} files (max 4)`);
    const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    for (const name of shots) {
      const st = lstatSync(join(shotsDir, name));
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
        found.push(`dossier: screenshots/${name} has a bad name (letters, digits and . _ -, not starting with . or -)`);
      }
      if (st.size > DOSSIER_MAX_BYTES) found.push(`dossier cap: screenshots/${name} is ${n(st.size)} bytes (max 256 KiB)`);
      const head = Buffer.alloc(8);
      const fd = openSync(join(shotsDir, name), "r");
      try { readSync(fd, head, 0, 8, 0); } finally { closeSync(fd); }
      if (!head.equals(png) && !(head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff)) {
        found.push(`dossier: screenshots/${name} is neither a PNG nor a JPEG`);
      }
    }
  } catch {
    found.push("dossier: screenshots/ cannot be read");
  }

  const lines = [`main.ts: no dossier.json written: buildDossier refuses this entry (${found.length} reason${found.length === 1 ? "" : "s"}):`];
  for (const line of found) lines.push(`  ${line}`);
  lines.push(`(buildDossier stopped at the first it met: ${err.message})`);
  return lines.join("\n");
}
