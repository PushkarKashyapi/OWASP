
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const templatesDir = path.resolve(currentDir, "../templates");

const projectRoot = process.env.INIT_CWD || process.cwd();

// Template directories
const testTemplateDir = path.join(templatesDir, "test");
const testTargetDir = path.join(projectRoot, "test");

const workflowTemplateDir = path.join(
  templatesDir,
  ".github",
  "workflows"
);

const workflowTargetDir = path.join(
  projectRoot,
  ".github",
  "workflows"
);

// Root-level configuration files
const rootConfigFiles = [
  "jest.config.js",
  "osv-scanner.toml"
];

// Copy directory recursively without overwriting existing files.
function copyDirectory(source, target) {
  if (!fs.existsSync(source)) {
    throw new Error(`Templates directory not found: ${source}`);
  }

  fs.mkdirSync(target, { recursive: true });

  for (const entry of fs.readdirSync(source, {
    withFileTypes: true
  })) {
    const src = path.join(source, entry.name);
    const dest = path.join(target, entry.name);

    if (entry.isDirectory()) {
      copyDirectory(src, dest);
    } else if (entry.isFile() && !fs.existsSync(dest)) {
      fs.copyFileSync(src, dest);
      console.log(`Copied: ${path.relative(projectRoot, dest)}`);
    } else if (fs.existsSync(dest)) {
      console.log(`Skipped existing file: ${path.relative(projectRoot, dest)}`);
    }
  }
}

// Copy individual configuration files into project root.
function copyRootFiles(files) {
  for (const file of files) {
    const source = path.join(templatesDir, file);
    const destination = path.join(projectRoot, file);

    if (!fs.existsSync(source)) {
      console.warn(`Template not found: ${file}`);
      continue;
    }

    if (fs.existsSync(destination)) {
      console.log(`Skipped existing file: ${file}`);
      continue;
    }

    fs.copyFileSync(source, destination);
    console.log(`Copied: ${file}`);
  }
}

// Configure package.json without modifying user build/start commands.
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

  // Add test script only if one does not already exist.
  packageJson.scripts.test ??= "jest --runInBand";

  // Preserve existing dependency versions.
  packageJson.devDependencies.jest ??= "^30.0.0";
  packageJson.devDependencies.supertest ??= "^7.0.0";

  fs.writeFileSync(
    packageJsonPath,
    JSON.stringify(packageJson, null, 2) + "\n"
  );

  console.log("VibeShield: package.json configured.");
}

try {
  // 1. Copy security test templates.
  copyDirectory(testTemplateDir, testTargetDir);

  console.log("VibeShield: test files copied successfully.");

  // 2. Copy GitHub Actions workflow.
  if (fs.existsSync(workflowTemplateDir)) {
    copyDirectory(workflowTemplateDir, workflowTargetDir);

    console.log("VibeShield: CI workflow copied successfully.");
  } else {
    console.warn(
      "VibeShield: CI workflow template not found; skipping workflow installation."
    );
  }

  // 3. Copy root-level configuration files.
  copyRootFiles(rootConfigFiles);

  // 4. Configure package.json.
  configurePackageJson();

  console.log(
    "VibeShield setup completed. Run your package manager's install command to install dependencies."
  );

} catch (error) {
  console.error(
    "VibeShield installation failed:",
    error.message
  );

  process.exitCode = 1;
}
