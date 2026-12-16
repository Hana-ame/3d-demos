# 模板 v2 —— 手机姿态单文件 3D 场景模板（STARTER V2）

单文件 Three.js（r128）模板：**改顶部一个 `SCENE MODEL` 区块即可生成一个新场景**。观察方案（手机姿态四元数环顾 + 触摸拖动降级 + 横竖屏不翻滚）与渲染方案（场景 pass 保持线性 HDR，材质阶段不做色调映射 → TAA 时间抗锯齿 resolve → 呈现 pass 内统一做曝光 + ACES 色调映射 + 线性空间 4-tap unsharp 锐化 + 暗角 + 抖动，另配 PMREM IBL 与静态高分辨率阴影）由外壳自动完成。

v2 是在 v1 外壳之上，把 20+ 个场景（写实建筑、自然海岸、像素横版、动漫校园……）反复手写的建模工具收进 `ctx`，把踩过的坑写进引擎与本文档，并附带通用构建 / QA 工具。

---

## 1. 文件结构

```
template-v2/
├── index.html            # 模板本体 + 示例场景（单文件，可直接双击 / 部署打开）
├── README.md             # 本文件
└── tools/
    ├── make-scene.mjs    # 把独立的 scene-model.js 注入模板，生成单文件场景
    ├── qa-views.mjs      # 无头浏览器手机竖屏 390×844@2x 姿态序列 QA 探针
    └── selftest.mjs      # 模板结构自检 + make-scene 往返一致性校验
```

仓库内副本位于 `_template-v2/`（下划线目录不会被 GitHub Pages 发布）；`_template/` 为 v1，保持原样。

---

## 2. 快速开始

**方式 A（直接改模板）**：复制 `index.html` → 把顶部注释块中的 `SCENE MODEL`（`var SCENE = { ... };`）整体换成你的场景 → 完成。

**方式 B（独立模型文件，推荐）**：
```bash
# 1. 写模型：scene-model-xxx.js，内容为一个 `var SCENE = { meta, env, build }` 区块（可带 banner 注释）
# 2. 注入模板生成单文件场景
node tools/make-scene.mjs scene-model-xxx.js out/xxx/index.html
# 3. QA（无头 Edge / Chrome，390×844@2x，合成陀螺仪姿态序列，输出截图与 qa-report.json）
node tools/qa-views.mjs file:///C:/.../out/xxx/index.html ./qa/xxx [标题关键字]
# 4. 检查 qa/xxx/qa-report.json：errors 为空、taaInfo.valid === true、sceneInfo 合理；逐张看截图
node tools/selftest.mjs   # 模板自身结构自检
```

**最小静态场景**（只建模，无动画）：
```js
var SCENE = {
  meta: { title: '示例 · DEMO', brand: 'DEMO', brandSub: 'SCENE', heading: '示例', desc: '……' },
  env: { viewpoint: [0, 1.6, 10], sun: { az: -60, el: 30, shadow: 24 } },
  build: function (ctx) {
    var T = ctx.THREE;
    var tex = ctx.rep(ctx.pixTex(function (g) {          // 16×16 像素地砖
      ctx.rect(g, 0, 0, 16, 16, '#5b7a4a');
      for (var i = 0; i < 30; i++) ctx.px(g, (i * 7) % 16, (i * 11) % 16, '#6f9159');
    }), 40, 40);
    var ground = new T.Mesh(new T.PlaneGeometry(400, 400), ctx.std({ map: tex, roughness: 0.95 }));
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; ctx.scene.add(ground);
    var box = new T.Mesh(new T.BoxGeometry(2, 2, 2), ctx.std({ roughness: 0.6 }));
    box.position.set(0, 1, -4); box.castShadow = box.receiveShadow = true; ctx.scene.add(box);
  }
};
```

---

## 3. v1 → v2 变更总览

| 类别 | v2 新增 / 变更 |
| --- | --- |
| ctx 建模工具 | `color / rep / nearest / pixTex / sprite / rect / px / flat / sprMat / spriteGeo / addSprite / addSpriteC / addGlow / instanced / refreshShadows / recaptureEnv / taaReset`（v1 的 `std / makeTex / glowTex / dotTex / aoTex / ao / rand / rr / pick / deg / clamp / gauss / rgba / dirPos / onFrame` 全部保留） |
| env 可选项 | `fov`（数字或 `[竖屏, 横屏]`，默认 `[76, 64]`）、`pitch`（初始俯仰，默认 `0.03`）、`idle`（开场漂移 `{yaw, pitch, speed}`）、`exposure`（ACES 曝光，默认 `1.0`）、`vignette`（暗角，默认 `0.36`）、`taaBlend`（TAA 历史混合，默认 `0.15`） |
| meta 可选项 | `features`（启动面板条目数组）、`btnGyro` / `btnTouch`（按钮文案）、`reticle: false`（隐藏中心准星） |
| 诊断接口 | `window.__sceneInfo()`（对象 / 网格 / 实例 / 三角面 / 贴图 / TAA 状态）、`window.__sceneGyro(a,b,g)`（合成姿态事件，QA 用） |
| 引擎修复 | 环境抓取 + PMREM 合并为可重入的 `recaptureEnvironment()`（对应 `ctx.recaptureEnv()`）；`ctx.refreshShadows()` 支持静态阴影按需重渲染 |
| 工具链 | `tools/make-scene.mjs`、`tools/qa-views.mjs`、`tools/selftest.mjs` |
| 示例场景 | 三层石台祭坛 + 金属球 + 晶体 + 石柱（v1 核心）+ v2 示例：实例化符文石环、像素「V2」徽章精灵、萤火光晕、远景丘陵环 |
| 兼容性 | v1 的 `scene-model-*.js` 不改一行即可在 v2 引擎上构建运行（已用 Terraria 模型回归验证：errors 为空、TAA valid、像素画面一致） |

---

## 4. SCENE MODEL 指南

### 4.1 meta

| 字段 | 说明 |
| --- | --- |
| `title` | 页面标题（QA 按关键字匹配 `document.title`） |
| `brand` / `brandSub` | 左上角品牌名 / 副标 |
| `heading` / `eyebrow` / `sub` | 启动面板标题 / 眉题 / 副标题 |
| `desc` | 启动面板说明（支持 HTML） |
| `hint` / `gyroHint` / `gyroToast` | 底部提示 / 姿态模式提示 / 开启姿态视角时的提示 toast |
| `themeColor` | `<meta name="theme-color">` |
| `theme` | CSS 变量：`leaf, sun, ink, glass, bg, titleA, titleB, titleC, btnInk, btnA, btnB` |
| `features` *(v2)* | 启动面板 `<li>` 文案数组，覆盖默认 3 条 |
| `btnGyro` / `btnTouch` *(v2)* | 两个启动按钮的文案 |
| `reticle` *(v2)* | `false` 时隐藏屏幕中心准星 |

### 4.2 env

| 字段 | 默认 | 说明 |
| --- | --- | --- |
| `background` | `0x1b2a40` | 场景背景色（清屏 / 兜底） |
| `fog` | `[0xdcb9a4, 60, 520]` | 雾 `[颜色, near, far]` |
| `viewpoint` | `[0, 1.62, 10.2]` | 相机位置（固定，不允许平移，保证 TAA 重投影精确） |
| `sky` | 内置黄昏色标 | 天穹渐变 `[[位置 0~1, 颜色], ...]`，0 天顶 / 0.5 地平线 / 1 天底 |
| `sun` | `{az:-70, el:28, ...}` | `color, intensity, shadow`(阴影包围盒半边长，米), `bias, normalBias, halo, haloScale, core, coreScale` |
| `hemi` / `fill` / `ambient` / `ambientColor` | — | 半球光 / 补光 / 环境光 |
| `sunTargetZ` | — | 太阳阴影目标 z 偏移 |
| `envCapture` | `[0, 2.4, 2.2]` | 环境反射 / PMREM IBL 抓取点（金属、玻璃质感来源） |
| `fov` *(v2)* | `[76, 64]` | 视野：数字（共用）或 `[竖屏, 横屏]` |
| `pitch` *(v2)* | `0.03` | 初始俯仰（弧度），也用于触摸归零 |
| `idle` *(v2)* | `{yaw:0.42, pitch:0.04, speed:1}` | 未开始时的开场漂移幅度与速度 |
| `exposure` *(v2)* | `1.0` | ACES 曝光 |
| `vignette` *(v2)* | `0.36` | 暗角强度（0 关闭） |
| `taaBlend` *(v2)* | `0.15` | TAA 当前帧权重（越大残影越少、抗锯齿越弱） |

### 4.3 build(ctx)

在 `SCENE.build(ctx)` 里建模并注册动画。执行顺序：`SCENE.build(ctx)` → 抓环境立方体贴图 → PMREM → 首帧渲染静态阴影（`shadowMap.autoUpdate = false`）→ 进入渲染循环。

- 所有需要投影的静态物体直接设 `castShadow / receiveShadow`。
- 地面接收阴影：`receiveShadow = true`；大面积不要 cast。
- 需要动态发光变化：改材质 `emissiveIntensity`、灯光 `intensity` 或精灵 `opacity`（都在 `onFrame` 里）。

---

## 5. ctx API 速查

### 5.1 v1 基础（全部保留）

| 成员 | 说明 |
| --- | --- |
| `THREE / scene / camera / renderer` | 引擎对象 |
| `std(opts)` | `MeshStandardMaterial`，默认 `roughness .9 / metalness 0 / envMapIntensity .8`，自动接收 IBL |
| `makeTex(w, h, draw, linear)` | 程序化 `CanvasTexture`，`draw(g, W, H)`；默认 sRGB，`linear=true` 用于法线 / 粗糙度 / 高度等数据贴图 |
| `glowTex / dotTex / aoTex` | 内置径向光晕 / 圆点 / 接触阴影贴图 |
| `rand() / rr(a,b) / pick(arr) / deg(d) / clamp(v,a,b) / gauss() / rgba(hex,a)` | 随机与数学工具（`rand` 为固定种子，场景可复现） |
| `dirPos(az, el, r)` | 由方位角 / 高度角 / 半径得到位置向量 |
| `ao(x, z, r, opacity)` | y≈0 平面上的贴地接触阴影贴花 |
| `onFrame(fn(time, dt))` | 注册每帧回调，`time` 秒、`dt` 秒（上限 0.05） |

### 5.2 v2 新增

| 成员 | 签名 | 说明 |
| --- | --- | --- |
| `color` | `color(hex)` | sRGB → 线性 `THREE.Color`（给需要直接操作的 Color 用） |
| `rep` | `rep(tex, rx, ry = rx)` | 克隆贴图为可平铺（`RepeatWrapping` + repeat），原贴图不动 |
| `nearest` | `nearest(tex)` | 设为最近邻采样、不生成 mipmap（像素风） |
| `pixTex` | `pixTex(draw, size = 16)` | 画一张 `size×size` 像素贴图并 `nearest`，默认 `RepeatWrapping`，`draw(g, size)` 里坐标 1 格 = 1 像素 |
| `sprite` | `sprite(w, h, draw, scale = 10)` | 精灵贴图：每个精灵像素放大 `scale` 倍绘制，`nearest` + 无 mipmap + Clamp；`draw(g)` 用 `w×h` 精灵像素坐标 |
| `rect / px` | `rect(g,x,y,w,h,c)` / `px(g,x,y,c)` | 画布速写：矩形 / 单像素（配合 `pixTex` / `sprite`） |
| `flat` | `flat(opts)` | `MeshBasicMaterial` 且 `toneMapped:false`：不受光平涂，保持像素本色（远山剪影、天空卡片、赛道标识等） |
| `sprMat` | `sprMat(tex, opts)` | 精灵材质：`flat` + `map:tex` + `transparent` + `alphaTest .42` + `DoubleSide`，可传 `opacity` 等覆盖 |
| `spriteGeo` | `spriteGeo(w, h)` | 底部锚定平面（`translate(0, h/2, 0)`）：缩放时以地面为基准，不飘 |
| `addSprite` | `addSprite(tex, w, h, x, baseY, z, opts)` | 底部锚定精灵（放进 `scene`，返回 mesh） |
| `addSpriteC` | `addSpriteC(tex, w, h, x, y, z, opts)` | 中心锚定精灵（悬浮图标、太阳、云片） |
| `addGlow` | `addGlow(x, y, z, scale, color, opacity)` | 加法混合光晕 `Sprite`（萤火、灯晕、晶体辉光），返回 sprite（可改 `opacity / position`） |
| `instanced` | `instanced(geo, mat, list, opts)` | `InstancedMesh`；`list` 项 `[x,y,z]` / `[x,y,z,ry]` / `[x,y,z,ry,sx,sy,sz]`；`opts {cast:false, receive:false}` 关投影；返回 mesh |
| `refreshShadows` | `refreshShadows()` | 让静态阴影重渲染一帧（物体挪位、或 `onFrame` 改完位置后手动调用一次） |
| `recaptureEnv` | `recaptureEnv()` | 重新抓取环境立方体贴图并重建 PMREM（改了天空 / 搬了大物体后调用） |
| `taaReset` | `taaReset()` | 清空 TAA 历史（瞬移相机、切换大场景后调用） |

### 5.3 示例片段

**像素贴图 + 精灵 + 底部锚定挤压拉伸**（卡通 / 像素风常用）：
```js
var tex = ctx.pixTex(function (g) {
  ctx.rect(g, 0, 0, 16, 16, '#7b5a3a');
  ctx.rect(g, 2, 2, 12, 1, '#9a744c'); ctx.rect(g, 2, 13, 12, 1, '#5a4028');
  ctx.px(g, 5, 7, '#3a2a1a'); ctx.px(g, 10, 7, '#3a2a1a');
}, 16);

var slimeTex = ctx.sprite(16, 12, function (g) {
  ctx.rect(g, 3, 5, 10, 7, '#6be07a'); ctx.rect(g, 4, 3, 8, 2, '#8ff09a');
  ctx.rect(g, 5, 7, 2, 2, '#123a1a'); ctx.rect(g, 9, 7, 2, 2, '#123a1a');
});
var slime = ctx.addSprite(slimeTex, 1.2, 0.9, 0.5, 0, -3);   // 底部锚定在地面
ctx.onFrame(function (t) {
  var s = 1 + Math.sin(t * 5) * 0.08;
  slime.scale.set(1 / s, s, 1);        // 挤压拉伸以地面为基准
});
```

**实例化 + 随机旋转缩放**：
```js
var list = [];
for (var i = 0; i < 200; i++) {
  var a = ctx.rand() * Math.PI * 2, r = 4 + ctx.rand() * 24;
  list.push([Math.cos(a) * r, 0.5, Math.sin(a) * r, ctx.rand() * 6.28, 1, 0.7 + ctx.rand() * 0.8, 1]);
}
ctx.instanced(new THREE.ConeGeometry(0.5, 1.4, 6), ctx.std({ color: 0x2e5b3a, roughness: 1 }), list);
```

**光晕 + 像素徽章**：
```js
var badge = ctx.addSpriteC(ctx.sprite(16, 16, function (g) { /* ... */ }), 0.9, 0.9, 2.4, 2.8, -4);
var halo = ctx.addGlow(2.4, 2.8, -4.2, 1.8, 0x59f0d6, 0.4);
```

**静态阴影刷新**：
```js
// 场景里某件静态大物体在 onFrame 前段改了位置 → 下一帧调用一次
someMesh.position.x = 3;
ctx.refreshShadows();
```

---

## 6. 诊断与测试接口

| 接口 | 返回 / 作用 |
| --- | --- |
| `window.__taaInfo()` | `{ hdr, w, h, frame, valid }`：TAA 目标尺寸、是否半浮点、帧号、历史是否有效 |
| `window.__sceneInfo()` | `{ three, mode, started, frame, hdr, valid, objects, meshObjects, instancedMeshes, instances, sprites, points, lines, triangles, textures, geometries }` |
| `window.__sceneGyro(alpha, beta, gamma)` | 派发一个合成的 `deviceorientation` 事件（与真实设备同路径进入四元数映射），QA 用 |

---

## 7. tools 工具

### make-scene.mjs
```bash
node tools/make-scene.mjs <scene-model.js> <out.html> [template.html]
```
- `scene-model.js`：含 `var SCENE = { ... };`；没有 banner 注释会自动补；`template.html` 默认 `../index.html`。
- 校验：模型缺 `var SCENE = {` 会直接报错；找不到模板内的 `SCENE MODEL / utils` 分界标记也会报错。

### qa-views.mjs
```bash
node tools/qa-views.mjs <url> <outDir> [titleKeyword]
```
- 手机竖屏 `390×844 @2x`、触摸模拟、等页面 `ready + __taaInfo + 标题含关键字`（36s 超时）。
- 点 `#btn-gyro` → 合成 `(alpha=0, beta=90)` 竖屏姿态 → 抓 11 张图：`taa-01-upright`、`taa-crop-center`（3× 放大裁切）、`taa-crop-sky`（3×）、`taa-02-turned`、`taa-03-turned-settled`、`taa-04-right`、`taa-05-right-more`、`taa-04b-left-front`、`taa-04c-left-arch`、`taa-06-back`、`taa-07-lookup`。
- 写 `qa-report.json`（taaInfo ×4、sceneInfo、errors、warnings、shots）；有运行时错误 / console error / 超时退出码为 1。
- 环境变量：`PORT`（默认 9343）、`BROWSER`（自定义浏览器路径；默认依次找 Edge → Chrome）。

### selftest.mjs
```bash
node tools/selftest.mjs
```
检查模板关键标记齐全，并把模板自身的 `SCENE MODEL` 抽出后经 `make-scene.mjs` 注入回模板做逐字节往返比对。

---

## 8. 场景设计经验（从历次场景沉淀）

### 8.1 手机竖屏构图公式
- 竖屏默认 FOV 76°：**水平半角仅约 19.8°**（`tan(38°)×0.462`），横屏 64° 时水平半角约 31°。
- 初始视线（-Z）上，深度 `D` 处可见半宽约为 `0.36 × D`（竖屏）。主体重心放在 `|x| ≤ 0.3 × D` 的走廊内，两侧和身后的内容靠转身 / 抬头揭示。
- 地平线在竖屏中位于画面中部略偏上时，地面占比更大；主体宜落在屏幕中下 1/3，避免被底部传感器面板（约 170px 高）遮住。
- 想调视野用 `env.fov: [竖屏, 横屏]`，不要直接改引擎里的常量。

### 8.2 360° 世界
- 手机是原地环顾的：**身后（+Z）和左右两侧都要有内容**。哪怕只放一圈远景丘陵 / 树线 / 云片 / 水面，也不要让转身后只剩天空 + 无限地面。
- 示例场景用 `ctx.instanced` 摆了 20 座远景丘陵环绕 360°（`cast:false, receive:false`），一次 draw call 填满地平线。
- 地平线附近避免大面积纯色空白：地平线晕、远山、雾能显著提升「世界感」。

### 8.3 背景板与远景
- 手写背景山丘大平面（宽 1000~1200、高约 150）时：**下缘必须延伸到视线以下（或贴到地面）**，否则转身或低头会看到「绿色平台边缘」。
- 背景纹理用周期函数（sin/cos 组合）绘制，保证横向无缝平铺；`ctx.rep` 只设 repeat，无缝需要画的时候就用周期函数。
- 竖直大平面要覆盖 ±60°~75° 视野；或者干脆做成环形 / 圆柱包围（示例用球面丘陵实例化环）。

### 8.4 像素 / 卡通风格
- 贴图一律 `ctx.pixTex` / `ctx.sprite`（最近邻、不生成 mipmap），TAA 对最近邻像素表现良好。
- **一张贴图不要铺满全部**：同一材质至少 2~4 套变体（如 `grass#0 / grass#1`），实例化时按变体分桶（每桶一个 `InstancedMesh`），否则重复纹理会看出字形规律。
- 平涂色 / 精灵用 `ctx.flat` / `ctx.sprMat`（`toneMapped:false`）保持鲜艳像素色，不要用 PBR 材质去拉低饱和度。
- 精灵用底部锚定点（`ctx.addSprite`）再在 `onFrame` 里改 `scale.y / scale.x` 做挤压拉伸（squash & stretch），以地面为基准不飘。
- 发光用 `ctx.addGlow`（加法混合）；亮度别太大（scale 0.4~1.0，opacity 0.4~0.6），过大会变成脏糊光斑。
- 天空 / 云 / 太阳多为像素贴图平面：用 `addSpriteC` 或 `spriteGeo`，`sprMat` 的 `fog:false` 可按需关雾。
- 整体色调靠 `env.sky / sun / hemi / fog` 决定，**不需要统一风格**：像素卡通就让天空饱和、阴影对比清楚；写实就按现实时间配色。

### 8.5 写实 / 照片感 / 电影感
- 材质：`ctx.std` + 程序化贴图（石纹、砖缝、水渍、木纹用噪声点 + 线条即可），金属 `metalness .8~1, roughness .1~.35`，粗糙表面 `roughness .8~.95`。
- 环境反射是写实关键：`env.envCapture` 放在场景视觉中心附近（约人眼高度、朝主体前一点）；新增 / 大改场景后用 `ctx.recaptureEnv()`。
- 阴影：`env.sun.shadow` 是阴影包围盒半边长，范围为场景主体范围 1.2~1.5 倍；`normalBias` 防阴影痤疮。静态阴影只在首帧渲染：这是性能与画质的关键，代价是**动画物体自身投影不会更新**。
- 用 `ctx.ao(x, z, r, opacity)` 给柱子、树根、建筑脚下加接触阴影贴花（贴 y=0.02 平面，非地面高度需要自己建 mesh 替代，如 `PlaneGeometry` 手动放）。
- 发光材质（熔炉、灯笼、晶体）用 `emissive / emissiveIntensity` + 点光源 + `ctx.addGlow` 三层叠加。
- 雾 `near/far` 拉出空气透视；远景地平线雾色要和天穹 0.5 附近色标接近。
- 相机 `viewpoint` 高度建议人眼 1.5~1.7m（或坐姿 0.6m），轻微俯仰 `pitch`。

### 8.6 动画感
- 有生命的东西都要动一点：悬浮物上下浮动（±0.05~0.1）、发光脉动、旗帜 / 树冠摆动、粒子升腾。
- 次级运动：主物体移动后，附属物（徽章光晕、水花、影子）跟随。
- 周期函数用不同相位错开（`Math.sin(t * k + i * 1.3)`），避免整排物体同步摆动。
- 速度要「有呼吸」：入场 / 待机动画周期 2~6 秒；不要所有东西同频。

### 8.7 性能
- 单页 draw call 越少越好：重复小物体全部 `ctx.instanced`；像素场景按贴图变体分桶合并。
- 像素贴图 16×16 足够，`ctx.pixTex` 不生成 mipmap。
- 静态阴影只渲染一帧；不要每帧 `refreshShadows()`，只在必要时调用。
- 粒子用 `Points` + `dotTex`（或少量 sprite）；大量小细节（小草、碎石、瓦砾）用实例化或合并几何。
- `ctx.rand()` 固定种子，场景可复现，便于对比 QA 截图。

### 8.8 常见坑（现象 → 原因 → 解法）

| 现象 | 原因 | 解法 |
| --- | --- | --- |
| 转身后看到背景平面硬边 / 绿色平台边 | 背景板太窄或下缘高于视线 | 加宽、下缘延伸到视野以下，或做环形背景 |
| 重复贴图看出规律 / 字形感 | 同一张贴图铺满大面积 | 每个 tile 做 2~4 套变体，实例化时按变体分桶随机分配 |
| 像素精灵边缘发灰 / 颜色变暗 | PBR 受光 + tone mapping 压低像素色 | 用 `ctx.flat` / `ctx.sprMat`（`toneMapped:false`）+ `pixTex` |
| 精灵缩放时飘离地面 | 平面以中心为锚点 | 用 `ctx.spriteGeo` / `ctx.addSprite` 底部锚定 |
| 动画物体投影不动 | 静态阴影只渲染首帧 | 挪位后调 `ctx.refreshShadows()`，或不要依赖动态投影 |
| 金属 / 玻璃反射是「死灰」 | 环境抓取点被遮挡或场景太单调 | 调整 `env.envCapture`；增加天空色标与发光物；用 `ctx.recaptureEnv()` 刷新 |
| 负海拔 / 地下场景的接触阴影浮空 | `ctx.ao` 固定在 y=0.02 平面 | 手动建贴花平面设 y 坐标，或 `ctx.flat` 贴图贴到对应高度 |
| 画面底部被 HUD 传感器面板挡住 | 面板高约 170px | 主体不要放在屏幕最下 1/4；或 `meta.reticle:false` / H 键隐藏 HUD |
| 横屏手机翻转翻滚 | 欧拉角直接平滑 | 已由引擎的四元数 + slerp + 屏幕方向补偿解决，不要改这类逻辑 |
| 初始视角太窄看不到东西 | 竖屏水平半角只有 ~19.8° | 用 8.1 的走廊公式重新摆主体，其余靠转身揭示 |
| 场景太亮 / 过曝发白 | ACES 曝光 + 强光 | 调低 `env.exposure`（0.75~0.95）或 `sun.intensity`；`vignette` 0.3~0.45 |

---

## 9. 验收与上线清单

**本地 QA**
- [ ] `node tools/selftest.mjs` 通过
- [ ] `node tools/qa-views.mjs <url> <outDir> <关键字>`：`errors` 为空、`taaInfo.valid === true`、`sceneInfo.started === true`、`mode === 'gyro'`
- [ ] 检查 `taa-01-upright`（初始构图）、`taa-04b-left-front` / `taa-04c-left-arch` / `taa-06-back`（360° 是否有内容）、`taa-07-lookup`（抬头天空 / 太阳）
- [ ] 检查 `taa-crop-center`（TAA 边缘与动态物体是否重影 / 过糊）
- [ ] 清理中间目录，只保留要交付的 2~3 张截图

**入库（3d-demos 仓库）**
1. 复制产物到 `<repo>/<scene-name>/index.html`
2. 根 `index.html` 加场景卡片；`README.md` 场景表加一行，并在技术段补一句「`xxx/` 同样只写 `SCENE MODEL`：……」；更新场景计数
3. 可选：用 `python -m http.server` 本地打开根页抽查卡片可点
4. `git add` → `commit` → `push`；轮询线上 `https://hana-ame.github.io/3d-demos/<scene-name>/index.html` 的 SHA256 与本地一致
5. 对线上 URL 再跑一遍 `qa-views.mjs` 并抽取 2~3 张截图交付

---

## 10. 与 v1 的关系

- `_template/`（v1）保留不动，历史场景与已有说明仍指向它。
- v2 引擎对 v1 的 `SCENE` 接口 100% 向后兼容：`meta / env / build(ctx)` 结构不变，v1 ctx 工具全部可用；只是新增了可选字段与工具。
- 之后新场景直接用 v2 即可；`_template-v2/index.html` 的顶部注释块也列出了全部 ctx 工具，写模型时可直接对照。