// 模板 v2 通用构建脚本：把 SCENE MODEL 模型文件注入模板，生成单文件 HTML 场景。
// 用法：node make-scene.mjs <scene-model.js> <out.html> [template.html]
//   scene-model.js  含 `// ==== SCENE MODEL ====` 区块（或直接是 `var SCENE = {...};`）
//   out.html        输出路径（目录不存在会自动创建）
//   template.html   模板本体，默认 ../index.html
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const [modelArg, outArg, tplArg] = process.argv.slice(2);
if (!modelArg || !outArg) {
  console.error('usage: node make-scene.mjs <scene-model.js> <out.html> [template.html]');
  process.exit(1);
}
const MODEL_PATH = path.resolve(modelArg);
const OUT_PATH = path.resolve(outArg);
const TPL_PATH = tplArg ? path.resolve(tplArg) : path.resolve(HERE, '..', 'index.html');

const START = '// ============================================================\n  //  SCENE MODEL —';
const END = '  // ============================================================\n  //  utils';

let tpl = fs.readFileSync(TPL_PATH, 'utf8');
let model = fs.readFileSync(MODEL_PATH, 'utf8').replace(/^\uFEFF/, '').trim();

if (!model.includes('var SCENE = {')) throw new Error('模型文件缺少 `var SCENE = {`：' + MODEL_PATH);
if (!model.startsWith('// ============================================================')) {
  model = '// ============================================================\n  //  SCENE MODEL — 模板 v2：新场景只需要修改这个区块\n  // ============================================================\n  ' + model;
}
const sIdx = tpl.indexOf(START);
const eIdx = tpl.indexOf(END);
if (sIdx < 0 || eIdx < 0 || eIdx <= sIdx) throw new Error('模板中找不到 SCENE MODEL / utils 分界标记：' + TPL_PATH);

const out = tpl.slice(0, sIdx) + model + '\n\n' + tpl.slice(eIdx);
if (!out.includes('var SCENE = {') || out.indexOf('var SCENE = {') < 0 || out.length < 20000) throw new Error('拼接结果异常');
fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
fs.writeFileSync(OUT_PATH, out);
console.log('built ' + OUT_PATH + ' (' + out.length + ' chars, model ' + model.length + ' chars)');