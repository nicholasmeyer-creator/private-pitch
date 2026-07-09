import { createServer } from "node:http";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const outDir = join(root, ".dev-dist");
const port = Number(process.env.PORT || 3000);

function readEnv() {
  const values = {};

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

const types = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml"
};

function build() {
  const env = readEnv();

  execFileSync(
    join(root, "node_modules/.bin/esbuild"),
    [
      "src/main.tsx",
      "--bundle",
      "--format=esm",
      "--sourcemap",
      "--outfile=.dev-dist/app.js",
      "--loader:.tsx=tsx",
      "--loader:.css=css",
      `--define:import.meta.env.VITE_SUPABASE_URL=${JSON.stringify(env.VITE_SUPABASE_URL || "")}`,
      `--define:import.meta.env.VITE_SUPABASE_ANON_KEY=${JSON.stringify(env.VITE_SUPABASE_ANON_KEY || "")}`,
      `--define:import.meta.env.VITE_DEMO_MODE=${JSON.stringify(env.VITE_DEMO_MODE || "true")}`
    ],
    { cwd: root, stdio: "pipe" }
  );
}

function send(res, status, body, type = "text/plain; charset=utf-8") {
  res.writeHead(status, { "content-type": type, "cache-control": "no-store" });
  res.end(body);
}

function sendFile(res, filePath) {
  if (!existsSync(filePath)) {
    send(res, 404, "Not found");
    return;
  }

  send(res, 200, readFileSync(filePath), types[extname(filePath)] || "application/octet-stream");
}

await mkdir(outDir, { recursive: true });
build();

const server = createServer((req, res) => {
  try {
    const url = new URL(req.url || "/", `http://${req.headers.host}`);

    if (url.pathname === "/" || url.pathname === "/index.html") {
      build();
      send(
        res,
        200,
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
</html>`,
        "text/html; charset=utf-8"
      );
      return;
    }

    if (url.pathname === "/app.js" || url.pathname === "/app.css" || url.pathname === "/app.js.map") {
      sendFile(res, join(outDir, url.pathname.slice(1)));
      return;
    }

    const publicPath = normalize(join(root, "public", url.pathname));
    if (publicPath.startsWith(join(root, "public"))) {
      sendFile(res, publicPath);
      return;
    }

    send(res, 404, "Not found");
  } catch (error) {
    send(res, 500, error instanceof Error ? error.message : "Server error");
  }
});

server.listen(port, "127.0.0.1", () => {
  console.log(`Local dev server running at http://127.0.0.1:${port}/`);
});
