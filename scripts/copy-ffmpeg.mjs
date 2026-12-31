import fs from "fs";
import path from "path";

const srcDir = path.join(process.cwd(), "node_modules/@ffmpeg/core/dist/umd");
const destDir = path.join(process.cwd(), "public/ffmpeg");
const files = ["ffmpeg-core.js", "ffmpeg-core.wasm"];

if (!fs.existsSync(srcDir)) {
  console.warn("[copy-ffmpeg] @ffmpeg/core UMD dist not found; skipping.");
  process.exit(0);
}

fs.mkdirSync(destDir, { recursive: true });

for (const file of files) {
  const src = path.join(srcDir, file);
  const dest = path.join(destDir, file);
  if (!fs.existsSync(src)) continue;

  const srcStat = fs.statSync(src);
  if (fs.existsSync(dest) && fs.statSync(dest).size === srcStat.size) {
    continue;
  }

  fs.copyFileSync(src, dest);
  console.log(`[copy-ffmpeg] Copied ${file} (${Math.round(srcStat.size / 1024)} KB)`);
}
