import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const clientDir = path.resolve(__dirname, 'client');

console.log('=======================================================');
console.log('--- Starting Rice Mill Software Cloud Build ---');
console.log('=======================================================');

// 1. Ensure client dependencies are installed if missing
const clientNodeModules = path.join(clientDir, 'node_modules');
if (!fs.existsSync(clientNodeModules)) {
  console.log('1. Installing client dependencies in ./client ...');
  try {
    execSync('npm install --include=dev', {
      cwd: clientDir,
      stdio: 'inherit'
    });
  } catch (err) {
    console.warn('Warning during client npm install:', err.message);
  }
} else {
  console.log('1. client/node_modules already present, skipping redundant npm install.');
}

// 2. Build React Frontend using Vite
console.log('2. Building React Frontend with Vite...');
const isWin = process.platform === 'win32';
const viteExt = isWin ? '.cmd' : '';
const clientVitePkg = path.join(clientDir, 'node_modules', 'vite', 'package.json');
const rootVitePkg = path.join(__dirname, 'node_modules', 'vite', 'package.json');

const viteCmd = fs.existsSync(clientVitePkg)
  ? `"${path.join(clientDir, 'node_modules', '.bin', 'vite' + viteExt)}" build`
  : fs.existsSync(rootVitePkg)
  ? `"${path.join(__dirname, 'node_modules', '.bin', 'vite' + viteExt)}" build`
  : 'npx vite build';

execSync(viteCmd, {
  cwd: clientDir,
  stdio: 'inherit'
});

// 3. Mirror compiled assets to multiple locations for cloud hosting compatibility
const clientDist = path.resolve(clientDir, 'dist');
const rootDist = path.resolve(__dirname, 'dist');
const rootBuild = path.resolve(__dirname, 'build');
const rootAssets = path.resolve(__dirname, 'assets');

if (fs.existsSync(clientDist)) {
  console.log('3. Preparing cloud deployment output directories...');

  // Clean stale assets
  if (fs.existsSync(rootDist)) fs.rmSync(rootDist, { recursive: true, force: true });
  if (fs.existsSync(rootBuild)) fs.rmSync(rootBuild, { recursive: true, force: true });
  if (fs.existsSync(rootAssets)) fs.rmSync(rootAssets, { recursive: true, force: true });

  // Copy to ./dist
  fs.cpSync(clientDist, rootDist, { recursive: true });

  // Copy to ./build (for Create React App presets)
  fs.cpSync(clientDist, rootBuild, { recursive: true });

  // Copy all assets, index.html, splash-bg.jpg directly to root ./ (for Hostinger Output directory: ./)
  const distFiles = fs.readdirSync(clientDist);
  for (const file of distFiles) {
    const srcPath = path.join(clientDist, file);
    const destPath = path.join(__dirname, file);
    if (fs.statSync(srcPath).isDirectory()) {
      fs.cpSync(srcPath, destPath, { recursive: true });
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }

  console.log('✓ Successfully populated:');
  console.log('  - ./dist (Vite preset standard)');
  console.log('  - ./build (CRA preset standard)');
  console.log('  - ./ (Hostinger root output directory)');
} else {
  console.error('ERROR: client/dist was not generated!');
  process.exit(1);
}

console.log('=======================================================');
console.log('✓ Rice Mill Software Build Completed Successfully!');
console.log('=======================================================');
