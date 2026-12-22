import express, { type Express } from "express";
import fs from "fs";
import { type Server } from "http";
import { nanoid } from "nanoid";
import path from "path";
import { createServer as createViteServer, loadConfigFromFile } from "vite";

export async function setupVite(app: Express, server: Server) {
  // The public tunnel points at this dev server, and Vite's HMR client reloads
  // the whole page whenever its WebSocket drops and reconnects (wiping a form
  // being filled in). Keep HMR off unless a developer explicitly opts in; the
  // Vite client script is removed below so it cannot poll/reconnect at all.
  const hmrEnabled = process.env.VITE_ENABLE_HMR === "true";
  const serverOptions = {
    middlewareMode: true,
    hmr: hmrEnabled ? { server } : (false as const),
    allowedHosts: true as const,
  };

  // `vite.config.ts` exports a config function (it picks its plugins from the
  // Vite command), so read it back the same way the CLI does instead of
  // spreading it.
  const projectRoot = path.resolve(import.meta.dirname, "../..");
  const loaded = await loadConfigFromFile(
    { command: "serve", mode: "development" },
    undefined,
    projectRoot,
  );
  if (!loaded) throw new Error("Could not load vite.config.ts");

  const vite = await createViteServer({
    ...loaded.config,
    configFile: false,
    server: serverOptions,
    appType: "custom",
  });

  if (!hmrEnabled) {
    // Vite's CSS modules still import `/@vite/client` for style injection. Serve
    // a tiny no-HMR shim instead of the real client, whose WebSocket reconnect
    // handler calls location.reload() and would wipe forms when the tunnel or
    // Preview connection drops.
    app.get("/@vite/client", (_req, res) => {
      res
        .status(200)
        .set("Content-Type", "application/javascript; charset=utf-8")
        .set("Cache-Control", "no-store")
        .send(
          `const noop = () => {};
export function createHotContext() {
  return { accept: noop, acceptExports: noop, dispose: noop, prune: noop, decline: noop, invalidate: noop, on: noop, off: noop, send: noop, data: {} };
}
export function updateStyle(id, content) {
  let el = document.querySelector('style[data-vite-dev-id="' + CSS.escape(id) + '"]');
  if (!el) {
    el = document.createElement("style");
    el.setAttribute("data-vite-dev-id", id);
    document.head.appendChild(el);
  }
  el.textContent = content;
}
export function removeStyle(id) {
  const el = document.querySelector('style[data-vite-dev-id="' + CSS.escape(id) + '"]');
  if (el) el.remove();
}
`,
        );
    });
  }

  app.use(vite.middlewares);
  app.use("*", async (req, res, next) => {
    const url = req.originalUrl;

    try {
      const clientTemplate = path.resolve(
        import.meta.dirname,
        "../..",
        "client",
        "index.html"
      );

      // always reload the index.html file from disk incase it changes
      let template = await fs.promises.readFile(clientTemplate, "utf-8");
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid()}"`
      );
      let page = await vite.transformIndexHtml(url, template);
      if (!hmrEnabled) {
        page = page.replace(
          /<script\s+type="module"\s+src="\/@vite\/client"><\/script>\s*/g,
          "",
        );
      }
      res.status(200).set({ "Content-Type": "text/html" }).end(page);
    } catch (e) {
      vite.ssrFixStacktrace(e as Error);
      next(e);
    }
  });
}

