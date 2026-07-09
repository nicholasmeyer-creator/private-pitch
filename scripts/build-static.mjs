import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const dist = join(root, "dist");

function readEnv() {
  const values = {
    VITE_SUPABASE_URL: process.env.VITE_SUPABASE_URL,
    VITE_SUPABASE_ANON_KEY: process.env.VITE_SUPABASE_ANON_KEY,
    VITE_DEMO_MODE: process.env.VITE_DEMO_MODE
  };

  for (const file of [".env", ".env.local"]) {
    const path = join(root, file);
    if (!existsSync(path)) continue;

    for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
      const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
      if (!match) continue;
      values[match[1]] = match[2].replace(/^"|"$/g, "");
    }
  }

  return values;
}

const env = readEnv();

function copyDir(source, target) {
  if (!existsSync(source)) return;
  mkdirSync(target, { recursive: true });

  for (const entry of readdirSync(source)) {
    const from = join(source, entry);
    const to = join(target, entry);
    if (statSync(from).isDirectory()) {
      copyDir(from, to);
    } else {
      copyFileSync(from, to);
    }
  }
}

rmSync(dist, { force: true, recursive: true });
mkdirSync(dist, { recursive: true });
copyDir(join(root, "public"), dist);

execFileSync(
  join(root, "node_modules/.bin/esbuild"),
  [
    "src/main.tsx",
    "--bundle",
    "--format=esm",
    "--minify",
    "--sourcemap",
    "--outfile=dist/app.js",
    "--loader:.tsx=tsx",
    "--loader:.css=css",
    `--define:import.meta.env.VITE_SUPABASE_URL=${JSON.stringify(env.VITE_SUPABASE_URL || "")}`,
    `--define:import.meta.env.VITE_SUPABASE_ANON_KEY=${JSON.stringify(env.VITE_SUPABASE_ANON_KEY || "")}`,
    `--define:import.meta.env.VITE_DEMO_MODE=${JSON.stringify(env.VITE_DEMO_MODE || "true")}`
  ],
  { cwd: root, stdio: "inherit" }
);

writeFileSync(
  join(dist, "index.html"),
  `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <link rel="stylesheet" href="/app.css" />
    <title>Private Pitch</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/app.js"></script>
  </body>
</html>`
);
