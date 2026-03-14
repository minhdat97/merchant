import fs from "node:fs";
import path from "node:path";

const buildDir = path.resolve(process.cwd(), "build");

function collectFiles(dir, acc = []) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectFiles(fullPath, acc);
    } else if (entry.isFile()) {
      const size = fs.statSync(fullPath).size;
      acc.push({ path: fullPath, size });
    }
  }
  return acc;
}

function toKB(bytes) {
  return Math.ceil(bytes / 1024);
}

if (!fs.existsSync(buildDir)) {
  console.error("Build directory not found. Run build first.");
  process.exit(1);
}

const files = collectFiles(buildDir);
const totalBytes = files.reduce((sum, file) => sum + file.size, 0);
const mapBytes = files.filter((file) => file.path.endsWith(".map")).reduce((sum, file) => sum + file.size, 0);
const nonMapBytes = totalBytes - mapBytes;
const topFiles = [...files].sort((a, b) => b.size - a.size).slice(0, 20);

console.log(`build_total_kb=${toKB(totalBytes)}`);
console.log(`build_no_map_kb=${toKB(nonMapBytes)}`);
console.log(`build_map_kb=${toKB(mapBytes)}`);
console.log("top_20_files_kb=");
for (const file of topFiles) {
  const relPath = path.relative(process.cwd(), file.path);
  console.log(`${toKB(file.size)}\t${relPath}`);
}
