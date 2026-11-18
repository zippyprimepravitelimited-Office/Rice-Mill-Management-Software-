import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('--- Starting Rice Mill Software Build ---');

// 1. Build Client
console.log('Building React Frontend...');
execSync('npm run build', {
  cwd: path.resolve(__dirname, 'client'),
  stdio: 'inherit'
});

// 2. Mirror client/dist to dist and build in root for any cloud host preset
const clientDist = path.resolve(__dirname, 'client/dist');
const rootDist = path.resolve(__dirname, 'dist');
const rootBuild = path.resolve(__dirname, 'build');

if (fs.existsSync(clientDist)) {
  console.log('Copying distribution assets to ./dist and ./build ...');
  fs.cpSync(clientDist, rootDist, { recursive: true });
  fs.cpSync(clientDist, rootBuild, { recursive: true });
  console.log('✓ Successfully created ./dist and ./build output directories');
} else {
  console.error('Warning: client/dist was not found!');
}

console.log('--- Build Finished Successfully ---');
