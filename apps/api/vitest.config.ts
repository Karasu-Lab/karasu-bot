import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@/api": fileURLToPath(new URL("./src", import.meta.url)),
      "@/shared": fileURLToPath(
        new URL("../../packages/shared/src", import.meta.url),
      ),
    },
  },
});
