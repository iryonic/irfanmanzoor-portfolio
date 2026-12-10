import { spawn } from 'node:child_process';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.dirname(fileURLToPath(import.meta.url));
const backendDir = path.join(rootDir, 'backend');
const frontendDir = path.join(rootDir, 'frontend');

function isPortOpen(port, host = '127.0.0.1') {
  return new Promise((resolve) => {
    const socket = net.createConnection({ port, host });
    socket.once('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.once('error', () => {
      socket.destroy();
      resolve(false);
    });
  });
}

async function main() {
  const children = [];
  const backendAlreadyRunning = await isPortOpen(8000);

  if (!backendAlreadyRunning) {
    console.log('Starting Laravel API server on http://127.0.0.1:8000 ...');
    const phpProc = spawn('php', ['artisan', 'serve', '--host=127.0.0.1', '--port=8000'], {
      cwd: backendDir,
      stdio: 'inherit',
      shell: false,
    });
    children.push(phpProc);
    phpProc.on('exit', (code) => {
      if (code !== null && code !== 0) {
        console.error(`Laravel server exited with code ${code}`);
      }
    });
  } else {
    console.log('Laravel API server already active on http://127.0.0.1:8000');
  }

  console.log('Starting React + Vite dev server ...');
  const viteBin = path.join(frontendDir, 'node_modules', 'vite', 'bin', 'vite.js');
  const viteProc = spawn(process.execPath, [viteBin], {
    cwd: frontendDir,
    stdio: 'inherit',
    shell: false,
  });
  children.push(viteProc);

  const shutdown = () => {
    for (const child of children) {
      if (!child.killed) {
        child.kill();
      }
    }
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);

  viteProc.on('exit', (code) => {
    for (const child of children) {
      if (child !== viteProc && !child.killed) {
        child.kill();
      }
    }
    process.exit(code ?? 0);
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
