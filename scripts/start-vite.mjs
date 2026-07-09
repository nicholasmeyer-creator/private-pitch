import { createServer } from "vite";

const server = await createServer({
  root: process.cwd(),
  configFile: false,
  server: {
    host: "127.0.0.1",
    port: 3000
  },
  resolve: {
    alias: {
      "@": process.cwd()
    }
  }
});

await server.listen();
server.printUrls();
