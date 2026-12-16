// 模板 v2 自检：检查模板关键结构、SCENE MODEL 往返拼接一致性、工具脚本存在性。
// 用法：node selftest.mjs
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const TPL = path.resolve(HERE, '..', 'index.html');
const html = fs.readFileSync(TPL, 'utf8');

let failed = 0;
function check(name, cond, detail) {
  console.log((cond ? 'PASS ' : 'FAIL ') + name + (detail ? ' — ' + detail : ''));
  if (!cond) failed++;
}

const needles = [
  'SCENE MODEL — 模板 v2', 'ENGINE v2', 'function sceneFov(', 'function recaptureEnvironment(',
  'window.__sceneInfo', 'window.__sceneGyro', 'function pixTex(', 'function sprite(',
  'function addGlow(', 'function addInstanced(', 'refreshShadows:', 'ctx.recaptureEnv = recaptureEnvironment;',
  'taaBlend', 'vignette', 'if (m.features && m.features.length)', "m.reticle === false"
];
for (const n of needles) check('contains ' + JSON.stringify(n), html.includes(n));

const START = '// ============================================================\n  //  SCENE MODEL —';
const END = '  // ============================================================\n  //  utils';
const sIdx = html.indexOf(START), eIdx = html.indexOf(END);
check('SCENE MODEL / utils markers', sIdx >= 0 && eIdx > sIdx);
const model = html.slice(sIdx, eIdx).trim();
check('SCENE MODEL has meta/env/build', model.includes('var SCENE = {') && model.includes('meta:') && model.includes('env:') && model.includes('build: function (ctx)'));

// 往返拼接：抽出模板自身的 SCENE MODEL，用 make-scene.mjs 注入回模板，应与原文件逐字节一致
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tpl2-selftest-'));
const modelPath = path.join(tmp, 'scene-model.js');
const outPath = path.join(tmp, 'out.html');
fs.writeFileSync(modelPath, model);
try {
  execFileSync(process.execPath, [path.join(HERE, 'make-scene.mjs'), modelPath, outPath, TPL], { stdio: 'pipe' });
  const round = fs.readFileSync(outPath, 'utf8');
  check('make-scene round-trip identical', round === html, `round=${round.length} orig=${html.length}`);
} catch (err) {
  check('make-scene round-trip identical', false, String(err && err.message || err));
}
fs.rmSync(tmp, { recursive: true, force: true });

for (const f of ['make-scene.mjs', 'qa-views.mjs']) check('tool exists ' + f, fs.existsSync(path.join(HERE, f)));

console.log(failed ? `SELFTEST FAILED (${failed})` : 'SELFTEST OK');
process.exit(failed ? 1 : 0);