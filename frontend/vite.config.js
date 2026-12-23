import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()], // compiles JSX and reloads the page on save
  server: {
    port: 5173,       // must match CORS_ORIGINS in the backend .env
    strictPort: true, // fail if taken, rather than switch and break CORS
  },
});