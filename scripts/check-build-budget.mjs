import fs from "node:fs";
import path from "node:path";

const buildDir = path.resolve(process.cwd(), "build");
const defaultBudgetKB = 8200;
const budgetKB = Number(process.env.BUILD_SIZE_BUDGET_KB || defaultBudgetKB);

function collectFiles(dir, acc = []) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectFiles(fullPath, acc);
    } else if (entry.isFile()) {
      const size = fs.statSync(fullPath).size;
      acc.push(size);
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

if (!Number.isFinite(budgetKB) || budgetKB <= 0) {
  console.error(`Invalid BUILD_SIZE_BUDGET_KB: ${process.env.BUILD_SIZE_BUDGET_KB}`);
  process.exit(1);
}

const totalBytes = collectFiles(buildDir).reduce((sum, fileSize) => sum + fileSize, 0);
const totalKB = toKB(totalBytes);

if (totalKB > budgetKB) {
  console.error(`Build size check failed: ${totalKB} KB > ${budgetKB} KB`);
  console.error("Run `yarn size:report` to inspect largest files.");
  process.exit(1);
}

console.log(`Build size check passed: ${totalKB} KB <= ${budgetKB} KB`);
