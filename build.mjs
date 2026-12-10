import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.dirname(fileURLToPath(import.meta.url));
const frontendDir = path.join(rootDir, 'frontend');
const rootDistDir = path.join(rootDir, 'dist');
const frontendDistDir = path.join(frontendDir, 'dist');
const installOnly = process.argv.includes('--install-only');

const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';

function hasFrontendBuildToolchain() {
  const requiredPaths = [
    path.join(frontendDir, 'node_modules', 'typescript', 'bin', 'tsc'),
    path.join(frontendDir, 'node_modules', 'vite', 'bin', 'vite.js'),
    path.join(frontendDir, 'node_modules', '@vitejs', 'plugin-react', 'package.json'),
    path.join(frontendDir, 'node_modules', '@tailwindcss', 'vite', 'package.json'),
    path.join(frontendDir, 'node_modules', 'react', 'package.json'),
  ];
  return requiredPaths.every((target) => fs.existsSync(target));
}

function ensureFrontendDependencies() {
  if (hasFrontendBuildToolchain()) {
    return;
  }

  console.log('Installing frontend dependencies (including build toolchain)...');
  const hasLockfile = fs.existsSync(path.join(frontendDir, 'package-lock.json'));
  const installEnv = { ...process.env, NODE_ENV: 'development' };

  const primaryArgs = hasLockfile
    ? ['ci', '--include=dev', '--no-audit', '--no-fund']
    : ['install', '--include=dev', '--no-audit', '--no-fund'];

  const firstAttempt = spawnSync(npmCmd, primaryArgs, {
    cwd: frontendDir,
    stdio: 'inherit',
    env: installEnv,
    shell: process.platform === 'win32',
  });

  if (firstAttempt.status === 0 && hasFrontendBuildToolchain()) {
    return;
  }

  if (hasLockfile) {
    console.warn('npm ci did not complete cleanly; retrying with npm install --include=dev...');
    const fallbackAttempt = spawnSync(
      npmCmd,
      ['install', '--include=dev', '--no-audit', '--no-fund'],
      {
        cwd: frontendDir,
        stdio: 'inherit',
        env: installEnv,
        shell: process.platform === 'win32',
      },
    );
    if (fallbackAttempt.status === 0 && hasFrontendBuildToolchain()) {
      return;
    }
  }

  throw new Error('Failed to install frontend dependencies required for TypeScript and Vite build.');
}

function runNodeTool(scriptRelativePath, args = []) {
  const scriptPath = path.join(frontendDir, scriptRelativePath);
  execFileSync(process.execPath, [scriptPath, ...args], {
    cwd: frontendDir,
    stdio: 'inherit',
    env: process.env,
  });
}

function syncRootDist() {
  if (!fs.existsSync(frontendDistDir)) {
    throw new Error(`Expected Vite standalone output directory missing: ${frontendDistDir}`);
  }
  fs.rmSync(rootDistDir, { recursive: true, force: true });
  fs.cpSync(frontendDistDir, rootDistDir, { recursive: true });
}

ensureFrontendDependencies();

if (!installOnly) {
  console.log('1/3 Running TypeScript check (tsc -b)...');
  runNodeTool(path.join('node_modules', 'typescript', 'bin', 'tsc'), ['-b']);

  console.log('2/3 Building standalone SPA bundle into frontend/dist and ./dist...');
  runNodeTool(path.join('node_modules', 'vite', 'bin', 'vite.js'), ['build']);
  syncRootDist();

  console.log('3/3 Building Laravel SPA bundle into backend/public/app...');
  runNodeTool(path.join('node_modules', 'vite', 'bin', 'vite.js'), [
    'build',
    '--base=/app/',
    '--outDir=../backend/public/app',
  ]);
}
