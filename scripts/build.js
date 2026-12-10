import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const root = process.cwd();
const distDir = path.join(root, 'dist');

const jsFiles = [];
function collectJs(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectJs(full);
    } else if (entry.name.endsWith('.js')) {
      jsFiles.push(full);
    }
  }
}

collectJs(path.join(root, 'src'));

// 1. Verify syntax of all source modules
for (const file of jsFiles) {
  execFileSync(process.execPath, ['--check', file], { stdio: 'inherit' });
}

// 2. Copy production assets cleanly to dist/
fs.rmSync(distDir, { recursive: true, force: true });
fs.mkdirSync(distDir, { recursive: true });

fs.copyFileSync(path.join(root, 'index.html'), path.join(distDir, 'index.html'));
fs.cpSync(path.join(root, 'styles'), path.join(distDir, 'styles'), { recursive: true });
fs.cpSync(path.join(root, 'src'), path.join(distDir, 'src'), { recursive: true });

if (fs.existsSync(path.join(root, 'assets'))) {
  fs.cpSync(path.join(root, 'assets'), path.join(distDir, 'assets'), { recursive: true });
}

// 3. Verify referenced files exist in dist/
const html = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
const requiredRefs = ['styles/style.css', 'src/main.js'];
for (const ref of requiredRefs) {
  if (!html.includes(ref) || !fs.existsSync(path.join(distDir, ref))) {
    throw new Error(`Missing production asset reference: ${ref}`);
  }
}

console.log(`Build succeeded: verified ${jsFiles.length} JS modules and generated dist/.`);
