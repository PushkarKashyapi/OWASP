#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const templatesDir = path.resolve(currentDir, "../templates");
const projectRoot = process.env.INIT_CWD || process.cwd();

// Dependency versions
const dependencies = {
  jest: "^30.5.2",
  supertest: "^7.3.2"
};

// Copy directories recursively without overwriting existing files
function copyDirectory(source, destination) {
  if (!fs.existsSync(source)) {
    console.log(`⚠️ Template directory not found: ${source}`);
    return;
  }

  fs.mkdirSync(destination, { recursive: true });

  for (const item of fs.readdirSync(source, { withFileTypes: true })) {
    const sourcePath = path.join(source, item.name);
    const destinationPath = path.join(destination, item.name);

    if (item.isDirectory()) {
      copyDirectory(sourcePath, destinationPath);
    } else if (!fs.existsSync(destinationPath)) {
      fs.copyFileSync(sourcePath, destinationPath);

      console.log(
        `✅ Created: ${path.relative(projectRoot, destinationPath)}`
      );
    } else {
      console.log(
        `⏭️ Skipped existing file: ${path.relative(projectRoot, destinationPath)}`
      );
    }
  }
}

// Copy root-level configuration files
function copyRootFiles() {
  const files = ["jest.config.js", "osv-scanner.toml"];

  for (const file of files) {
    const source = path.join(templatesDir, file);
    const destination = path.join(projectRoot, file);

    if (!fs.existsSync(source)) {
      console.log(`⚠️ Template not found: ${file}`);
      continue;
    }

    if (!fs.existsSync(destination)) {
      fs.copyFileSync(source, destination);
      console.log(`✅ Created: ${file}`);
    } else {
      console.log(`⏭️ Skipped existing file: ${file}`);
    }
  }
}

// Configure target project's package.json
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

  // Forcefully replace the test script
  // forcedd
  packageJson.scripts.test =
    "node --experimental-vm-modules ./node_modules/jest/bin/jest.js --config=jest.config.js --runInBand";

  // Forcefully add the build command
  packageJson.scripts.build =
    "node --check server.js && node --check app.js";

  // Write dependency names and versions
  packageJson.devDependencies.jest = dependencies.jest;
  packageJson.devDependencies.supertest = dependencies.supertest;

  fs.writeFileSync(
    packageJsonPath,
    JSON.stringify(packageJson, null, 2) + "\n",
    "utf8"
  );

  console.log("✅ VibeShield test script configured.");
  console.log("✅ VibeShield build script configured.");
  console.log("✅ Jest version:", dependencies.jest);
  console.log("✅ Supertest version:", dependencies.supertest);
  console.log("✅ Other existing scripts and dependencies preserved.");
}

// Install Jest and Supertest automatically
function installDependencies() {
  console.log("\n📦 Installing Jest and Supertest...\n");

  const npmCommand =
    process.platform === "win32" ? "npm.cmd" : "npm";

  execFileSync(
    npmCommand,
    [
      "install",
      "--save-dev",
      `jest@${dependencies.jest}`,
      `supertest@${dependencies.supertest}`
    ],
    {
      cwd: projectRoot,
      stdio: "inherit",
      shell: process.platform === "win32"
    }
  );

  console.log("\n✅ Jest installed successfully.");
  console.log("✅ Supertest installed successfully.");
  console.log("✅ package.json and package-lock.json updated.");
}

// Main initialization
export function init() {
  try {
    console.log("\n🛡️ Initializing VibeShield...\n");

    console.log("Target project:", projectRoot);

    // 1. Copy security test templates
    copyDirectory(
      path.join(templatesDir, "test"),
      path.join(projectRoot, "test")
    );

    console.log("✅ Security test templates processed.");

    // 2. Copy GitHub Actions workflows
    copyDirectory(
      path.join(templatesDir, ".github", "workflows"),
      path.join(projectRoot, ".github", "workflows")
    );

    console.log("✅ GitHub Actions workflows processed.");

    // 3. Copy configuration files
    copyRootFiles();

    // 4. Configure package.json
    configurePackageJson();

    // 5. Install dependencies automatically
    installDependencies();

    console.log("\n==================================");
    console.log(" VibeShield setup completed!");
    console.log("==================================");

    console.log("✅ Security templates installed.");
    console.log("✅ GitHub Actions configured.");
    console.log("✅ Jest and Supertest installed.");
    console.log("✅ Build and test scripts configured.");
    console.log("✅ package.json updated.");
    console.log("✅ package-lock.json updated.");

    console.log("\n🎉 VibeShield is ready!\n");

    console.log("Run your security tests using:");
    console.log("npm test\n");

    console.log("Run your build check using:");
    console.log("npm run build\n");

  } catch (error) {
    console.error("\n❌ VibeShield initialization failed:");
    console.error(error.message);

    process.exitCode = 1;
  }
}

init();
