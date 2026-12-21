import { loadEnv } from "vite";
import { defineConfig } from "vitest/config";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [tsconfigPaths()],
  test: { include: ["{src,server,worker,scripts}/**/*.test.ts"], env: loadEnv("test", process.cwd(), "") },
});
