// Usage: node qa_stills.mjs out.jpg frame1 frame2 ...  -> renders stills at 0.5 scale and tiles them
import { bundle } from '@remotion/bundler'; import { renderStill, selectComposition } from '@remotion/renderer';
import { execFileSync } from 'child_process'; import path from 'path'; import fs from 'fs';
const [out, ...frames] = process.argv.slice(2);
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts') });
const browserExecutable = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const composition = await selectComposition({ serveUrl, id: 'SentinelReel', browserExecutable });
const dir = fs.mkdtempSync('/tmp/claude-0/-home-user-SENTINEL-/875176bf-5000-5d8f-ac17-9f995c4ac681/scratchpad/qa-'); const files = [];
for (const fr of frames) { const o = path.join(dir, `f${String(fr).padStart(5, '0')}.png`);
  await renderStill({ serveUrl, composition, frame: Number(fr), output: o, scale: 0.4, browserExecutable, chromiumOptions: { gl: 'swangle' } }); files.push(o); }
const cols = Math.min(6, files.length), rows = Math.ceil(files.length / cols);
const args = []; files.forEach((f) => args.push('-i', f));
const lbl = files.map((_, i) => `[${i}:v]drawtext=text='${frames[i]}':x=6:y=6:fontsize=20:fontcolor=yellow:box=1:boxcolor=black@0.6[v${i}]`).join(';');
const pads = files.length < cols * rows ? Array.from({ length: cols * rows - files.length }).map((_, i) => `color=black:s=432x768:d=1[p${i}]`).join(';') + ';' : '';
const inputs = files.map((_, i) => `[v${i}]`).join('') + Array.from({ length: cols * rows - files.length }).map((_, i) => `[p${i}]`).join('');
execFileSync('ffmpeg', ['-v', 'error', '-y', ...args, '-filter_complex', `${lbl};${pads}${inputs}xstack=inputs=${cols * rows}:layout=${Array.from({ length: cols * rows }).map((_, i) => `${(i % cols) * 432}_${Math.floor(i / cols) * 768}`).join('|')}`, '-frames:v', '1', out]);
console.log('wrote', out);
