const { spawn } = require('node:child_process');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const backend = spawn(
  'dotnet',
  [
    'run',
    '--project',
    path.join(root, 'backend', 'Writer.Api', 'Writer.Api.csproj'),
    '--launch-profile',
    'http',
  ],
  { cwd: root, stdio: 'inherit' },
);
const frontend = spawn(
  process.execPath,
  [path.join(root, 'node_modules', '@angular', 'cli', 'bin', 'ng.js'), 'serve'],
  { cwd: root, stdio: 'inherit' },
);

let stopping = false;

function stop(exitCode) {
  if (stopping) {
    return;
  }

  stopping = true;
  process.exitCode = exitCode;
  for (const child of [backend, frontend]) {
    if (child.exitCode === null && !child.killed) {
      child.kill();
    }
  }
}

for (const child of [backend, frontend]) {
  child.on('error', (error) => {
    console.error(`Could not start ${child === backend ? 'backend' : 'frontend'}:`, error);
    stop(1);
  });
  child.on('exit', (code, signal) => {
    if (!stopping) {
      if (signal) {
        console.log(`A development server exited after ${signal}.`);
      }
      stop(code ?? 1);
    }
  });
}

process.on('SIGINT', () => stop(130));
process.on('SIGTERM', () => stop(143));
