import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const templateDir = path.resolve(currentDir, "../templates/test");

// Resolve the developer's project directory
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

function configurePackageJson() {
  const packageJsonPath = path.join(projectRoot, "package.json");

  if (!fs.existsSync(packageJsonPath)) {
    throw new Error("No package.json found in the target project.");
  }

  const packageJson = JSON.parse(
    fs.readFileSync(packageJsonPath, "utf8")
  );

  packageJson.scripts ??= {};
  packageJson.devDependencies ??= {};

  // Preserve existing scripts and add VibeShield scripts if missing.
  packageJson.scripts.test ??= "jest --runInBand";
  packageJson.scripts.build ??=
    "node --check src/server.js && node --check src/app.js";

  // Preserve existing dependency versions.
  packageJson.devDependencies.jest ??= "^30.0.0";
  packageJson.devDependencies.supertest ??= "^7.0.0";

  fs.writeFileSync(
    packageJsonPath,
    JSON.stringify(packageJson, null, 2) + "\n"
  );

  console.log("VibeShield: package.json configured.");
}

function installDependencies() {
  const npmCommand =
    process.platform === "win32" ? "npm.cmd" : "npm";

  console.log("VibeShield: installing Jest and Supertest...");

  const result = spawnSync(
    npmCommand,
    ["install", "--save-dev", "jest", "supertest"],
    {
      cwd: projectRoot,
      stdio: "inherit",
      shell: process.platform === "win32"
    }
  );

  if (result.error) {
    throw result.error;
  }

  if (result.status !== 0) {
    throw new Error("Failed to install Jest and Supertest.");
  }

  console.log("VibeShield: dependencies installed successfully.");
}

try {
  copyDirectory(templateDir, targetDir);
  console.log("VibeShield: template files copied successfully.");

  configurePackageJson();

  installDependencies();

  console.log("VibeShield setup completed successfully.");
} catch (error) {
  console.error("VibeShield installation failed:", error.message);
  process.exitCode = 1;
}