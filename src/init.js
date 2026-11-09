
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { execFileSync } from "child_process";

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const templatesDir = path.resolve(currentDir, "../templates");
const projectRoot = process.env.INIT_CWD || process.cwd();

// Copy directory recursively without overwriting existing files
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
      console.log(`✅ Created: ${path.relative(projectRoot, destinationPath)}`);
    } else {
      console.log(`⏭️ Skipped existing file: ${path.relative(projectRoot, destinationPath)}`);
    }
  }
}

// Copy individual root-level configuration files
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

// Configure the target project's package.json
function configurePackageJson() {
  const packageJsonPath = path.join(projectRoot, "package.json");

  if (!fs.existsSync(packageJsonPath)) {
    console.log("⚠️ package.json not found. Skipping package configuration.");
    return false;
  }

  const packageJson = JSON.parse(
    fs.readFileSync(packageJsonPath, "utf-8")
  );

  packageJson.scripts ??= {};
  packageJson.devDependencies ??= {};

  // Forcefully replace the existing test script
  packageJson.scripts.test =
    "node --experimental-vm-modules ./node_modules/jest/bin/jest.js --config=jest.config.js --runInBand";

  // Add dependencies only if they are missing
  packageJson.devDependencies.jest ??= "^30.0.0";
  packageJson.devDependencies.supertest ??= "^7.0.0";

  fs.writeFileSync(
    packageJsonPath,
    JSON.stringify(packageJson, null, 2) + "\n"
  );

  console.log("✅ Replaced test script with VibeShield test command.");
  console.log("✅ Preserved all other existing scripts.");
  console.log("✅ Updated package.json dependencies.");

  return true;
}

// Install dependencies and update package-lock.json
function installDependencies() {
  console.log("\n📦 Installing dependencies...");

  const npmCommand = process.platform === "win32" ? "npm.cmd" : "npm";

  execFileSync(npmCommand, ["install"], {
    cwd: projectRoot,
    stdio: "inherit",
    shell: process.platform === "win32"
  });

  console.log("✅ Dependencies installed successfully.");
}

// Main installer
export function init() {
  console.log("\n🛡️ Initializing VibeShield...\n");

  // Copy security test templates
  copyDirectory(
    path.join(templatesDir, "test"),
    path.join(projectRoot, "test")
  );

  // Copy GitHub Actions workflow templates
  copyDirectory(
    path.join(templatesDir, ".github", "workflows"),
    path.join(projectRoot, ".github", "workflows")
  );

  // Copy root configuration files
  copyRootFiles();

  // Configure package.json
  const configured = configurePackageJson();

  // Install dependencies
  if (configured) {
    installDependencies();
  }

  console.log("\n🎉 VibeShield initialization completed!\n");
}

init();
