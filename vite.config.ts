import { defineConfig, loadEnv } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsconfigPaths from "vite-tsconfig-paths";
import { nitro } from "nitro/vite";

export default defineConfig(({ command, mode }) => {
  // Server code reads process.env; Vite does not fill it from .env on its own.
  if (command === "serve") {
    for (const [key, value] of Object.entries(loadEnv(mode, process.cwd(), ""))) {
      process.env[key] ??= value;
    }
  }

  return {
    plugins: [
      tailwindcss(),
      tsconfigPaths(),
      // src/server.ts is our SSR error wrapper.
      tanstackStart({ server: { entry: "server" } }),
      // Detects Vercel / Netlify automatically; builds a Node server elsewhere.
      ...(command === "build" ? [nitro()] : []),
      viteReact(),
    ],
    resolve: {
      dedupe: ["react", "react-dom", "@tanstack/react-query", "@tanstack/react-router"],
    },
  };
});
