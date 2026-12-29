/**
 * Builds the whole site as one static page in ./preview, for showing it on a phone
 * without hosting. The real site is built with `npm run build`.
 */
import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import tailwind from "@tailwindcss/postcss";
import { build, type Plugin } from "esbuild";
import postcss from "postcss";

const root = path.resolve(import.meta.dirname, "..");
const out = path.join(root, "preview");
const shim = (name: string) => path.join(root, "scripts/preview", name);

const nextShims: Plugin = {
  name: "next-shims",
  setup(builder) {
    const map: Record<string, string> = {
      "next/link": shim("link.ts"), "next/image": shim("image.ts"),
      "next/navigation": shim("router.tsx"),
    };
    builder.onResolve({ filter: /^next\// }, ({ path: id }) => (map[id] ? { path: map[id] } : undefined));
  },
};

async function main() {
  await rm(out, { recursive: true, force: true });
  await mkdir(path.join(out, "images"), { recursive: true });
  await build({
    entryPoints: [shim("main.tsx")], outfile: path.join(out, "app.js"), bundle: true, minify: true, format: "iife",
    target: "es2022", jsx: "automatic", tsconfig: path.join(root, "tsconfig.json"), plugins: [nextShims],
    define: { "process.env.NODE_ENV": '"production"', "process.env": "{}" },
  });
  const css = path.join(root, "src/app/globals.css");
  const styles = await postcss([tailwind({ optimize: true })]).process(await readFile(css, "utf8"), { from: css });
  const fonts = `:root{--font-latin:"Manrope";--font-devanagari:"Anek Devanagari"}`;
  await writeFile(path.join(out, "style.css"), styles.css + fonts);
  for (const image of ["logo.png", "dr-chavhan-cutout.webp", "traditional-family.jpg", "ecg.jpg", "blood-pressure.jpg", "consultation.jpg", "patient-monitor.jpg", "dr-pavan-vishnu-chavhan.jpg", "dr-sachin-g-chavhan.jpg", "dr-ketan-s-rathod.jpg", "dr-harshad-kadam.jpg"])
    await cp(path.join(root, "public/images", image), path.join(out, "images", image));
  await writeFile(
    path.join(out, "index.html"),
    `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Dwarka Rugnalay website preview</title>
<meta name="claude:search" content="Review preview of a trilingual hospital website for Dwarka Rugnalay in Pusad. A visitor moves between seven pages, switches between English, Hindi and Marathi, and fills in the appointment and contact forms, which open WhatsApp with the details written. Bright white, mint and soft blue design with full-width photographs, large type and gentle scroll animations.">
<meta name="robots" content="noindex">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anek+Devanagari:wght@300..700&family=Manrope:wght@300..700&display=swap">
<link rel="stylesheet" href="style.css">
</head>
<body>
<div id="root"><p style="padding:2rem;text-align:center">Dwarka Rugnalay…</p></div>
<script src="app.js"></script>
</body>
</html>
`,
  );
}
void main();
