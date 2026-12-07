import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    setupFiles: "./src/test/setup.js",
    env: {
      VITE_SUPABASE_URL: "http://supabase.test",
      VITE_SUPABASE_KEY: "chave-de-teste",
    },
    restoreMocks: true,
    coverage: {
      include: ["src/**/*.{js,jsx}"],
      exclude: ["src/test/**", "src/main.jsx", "**/*.test.{js,jsx}"],
    },
  },
});
