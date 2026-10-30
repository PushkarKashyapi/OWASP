import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const templateDir = path.resolve(currentDir, "../templates/test");

// npm's original working directory: the developer's project
const projectRoot = process.env.INIT_CWD || process.cwd();

const targetDir = path.join(projectRoot, "test");

function copyDirectory(source, target) {
  if (!fs.existsSync(source)) {
    throw new Error(`Templates directory not found: ${source}`);
  }

  fs.mkdirSync(target, { recursive: true });

  for (const entry of fs.readdirSync(source, { withFileTypes: true })) {
    const src = path.join(source, entry.name);
    const dest = path.join(target, entry.name);

    if (entry.isDirectory()) {
      copyDirectory(src, dest);
    } else if (entry.isFile() && !fs.existsSync(dest)) {
      fs.copyFileSync(src, dest);
      console.log(`Copied: ${path.relative(projectRoot, dest)}`);
    }
  }
}

try {
  copyDirectory(templateDir, targetDir);
  console.log("VibeShield: template files installed successfully.");
} catch (error) {
  console.error("VibeShield installation failed:", error.message);
  process.exitCode = 1;
}