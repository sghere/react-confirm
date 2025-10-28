import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.tsx"],
  format: ["esm", "cjs"],
  dts: true,
  clean: false,
  minify: true,
  target: "esnext",
  external: ["react", "react-dom"],
  // loader: {
  //   ".css": "file", // ✅ allows importing CSS
  // },
  tsconfig: "tsconfig.json",
});
