// Development: rebuild on change, serve dist/, reload the browser.
import { spawn } from 'node:child_process';
import { watch } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from './serve.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const port = Number(process.env.PORT || 4321);
let building = false;
let queued = false;
let app = null;

function run() {
  if (building) { queued = true; return; }
  building = true;
  const child = spawn(process.execPath, [path.join(root, 'scripts/build.mjs'), '--dev'], { stdio: 'inherit' });
  child.on('exit', (code) => {
    building = false;
    if (code === 0) {
      if (!app) app = createServer({ port, live: true });
      else app.reload();
    }
    if (queued) { queued = false; run(); }
  });
}

let timer = null;
for (const dir of ['src', 'static', 'functions']) {
  watch(path.join(root, dir), { recursive: true }, () => {
    clearTimeout(timer);
    timer = setTimeout(run, 80);
  });
}
run();
