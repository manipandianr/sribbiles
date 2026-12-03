const { spawn } = require('child_process');
const net = require('net');
const path = require('path');
const fs = require('fs');

const rootDir = path.resolve(__dirname, '..');
const isWin = process.platform === 'win32';

function isPortOpen(port) {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    socket.setTimeout(600);
    socket.once('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.once('error', () => resolve(false));
    socket.once('timeout', () => {
      socket.destroy();
      resolve(false);
    });
    socket.connect(port, '127.0.0.1');
  });
}

function runProc(label, cmd, args, cwd) {
  const proc = spawn(cmd, args, {
    cwd,
    shell: isWin,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  proc.stdout.on('data', (d) => process.stdout.write(`[${label}] ${d}`));
  proc.stderr.on('data', (d) => process.stderr.write(`[${label}] ${d}`));
  return proc;
}

(async () => {
  const children = [];

  // 1. MongoDB
  const mongoUp = await isPortOpen(27017);
  if (mongoUp) {
    console.log('[mongo] MongoDB already running on 127.0.0.1:27017');
  } else {
    const mongodExe = 'C:\\Program Files\\MongoDB\\Server\\9.0\\bin\\mongod.exe';
    const dbPath = path.join(rootDir, '.mongodb-data');
    fs.mkdirSync(dbPath, { recursive: true });
    if (fs.existsSync(mongodExe)) {
      console.log('[mongo] Starting local MongoDB...');
      children.push(
        spawn(mongodExe, ['--dbpath', dbPath, '--port', '27017'], { stdio: 'ignore' })
      );
      await new Promise((r) => setTimeout(r, 1500));
    } else {
      console.log('[mongo] Make sure MongoDB is running or MONGODB_URI is set in backend/.env');
    }
  }

  // 2. Backend API
  const apiUp = await isPortOpen(5000);
  if (apiUp) {
    console.log('[api] Backend already running on http://localhost:5000');
  } else {
    console.log('[api] Starting backend server on http://localhost:5000...');
    children.push(runProc('api', 'npm', ['run', 'dev'], path.join(rootDir, 'backend')));
  }

  // 3. Frontend Vite
  const webUp = await isPortOpen(5173);
  if (webUp) {
    console.log('[web] Frontend already running on http://localhost:5173');
  } else {
    console.log('[web] Starting frontend Vite server on http://localhost:5173...');
    children.push(runProc('web', 'npm', ['run', 'dev'], path.join(rootDir, 'frontend')));
  }

  if (children.length === 0) {
    console.log('\nAll SCRIBBILES services are already live:');
    console.log('  Storefront: http://localhost:5173');
    console.log('  Backend:    http://localhost:5000/api/health');
    console.log('  Admin:      http://localhost:5173/admin/login\n');
    return;
  }

  const shutdown = () => {
    children.forEach((c) => {
      try {
        c.kill();
      } catch {}
    });
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
})();
