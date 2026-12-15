# 场景模板 · TEMPLATE

单文件 3D 场景模板：**观察方案、渲染方案、HUD、天空与灯光环境全部由外壳自动完成，新场景只需要修改文件顶部的 `SCENE MODEL` 区块**（文案主题、环境参数、建模函数、可选的每帧动态）。

- `index.html`：可直接运行的「模板示例」（三层石台 + 悬浮金属球 + 发光晶体 + 两侧石柱）。
- 目录名以下划线开头，GitHub Pages（Jekyll）默认忽略 `_` 开头的目录，因此不会被发布成公开页面，只作为仓库源码模板保留。

## 文件结构

| 区块 | 是否修改 | 内容 |
| --- | --- | --- |
| `SCENE MODEL` | **只改这里** | `meta` 文案与主题色、`env` 环境参数、`build(ctx)` 建模、`ctx.onFrame(...)` 动态 |
| `ENGINE` | 不改 | 工具函数、渲染器（ACES / sRGB / PCFSoft 阴影）、环境自动构建、`ctx` 建模上下文、环境抓取 + PMREM IBL、TAA 管线、视口 / 姿态控制、HUD、动画骨架 |

## 新场景只需要改 `SCENE MODEL`

1. 复制 `_template/index.html` 到新目录 `<new-scene>/index.html`（目录名会成为 Pages 路径）。
2. 改 `meta`：`title / brand / brandSub / heading / eyebrow / sub / desc / hint / gyroHint / gyroToast / themeColor`，以及 `theme` 里的配色变量（`leaf / sun / ink / glass / bg / titleA / titleB / titleC / btnInk / btnA / btnB`）——外壳会自动写入 HUD、启动面板和 CSS 变量。
3. 改 `env`：
   - `background` 背景色、`fog: [颜色, 近, 远]`、`viewpoint: [x, y, z]` 相机位置
   - `sky: [[位置0~1, 颜色], ...]` 天空渐变色标（0.5 附近为地平线）→ 外壳自动生成天穹
   - `sun: { az, el, color, intensity, shadow, halo, haloScale, core, coreScale }` → 外壳自动生成主方向光 + 静态阴影 + 太阳光晕（`az` 0 朝 -Z、正为右；`shadow` 是阴影包围盒半边长）
   - `hemi / fill / ambient` 补光，`envCapture: [x, y, z]` 环境反射抓取点
4. 改 `build(ctx)`：只写建模。`ctx` 提供 `THREE / scene / camera / renderer`、`std(opts)`（默认 `envMapIntensity 0.8` 的 MeshStandardMaterial，自动接收 IBL）、`makeTex(w,h,draw)`、`glowTex / dotTex / aoTex`、`rand() / rr() / pick() / deg() / clamp() / gauss() / rgba() / dirPos()`、`ao(x, z, radius, opacity)`（贴地接触阴影）。
5. 可选动态：在 `build` 末尾或任意处调用 `ctx.onFrame(function (time, dt) { ... })` 注册每帧回调（旋转、粒子、火焰、烟雾等）。
6. `SCENE MODEL` 以下的所有代码（`ENGINE` 区块）保持不动。

## 内置能力（引擎自动提供）

- 渲染：Three.js r128（cdnjs + jsDelivr 回退）、ACES 色调映射、sRGB 输出、PCFSoft 阴影、WebGL2 下 3072 阴影贴图 / 否则 2048、静态阴影只渲染首帧
- 抗锯齿：TAA 时间抗锯齿（Halton 抖动 + 旋转增量重投影历史帧 + 3×3 邻域钳制 + 暗角 / 抖动 present pass），`window.__taaInfo()` 可查 `{hdr, w, h, frame, valid}`
- 环境光照：天穹环境抓取（CubeCamera）→ PMREM 预滤波 → `scene.environment`
- 姿态控制：DeviceOrientation 四元数姿态（屏幕方向补偿、横屏翻滚修复）、最短弧 slerp、开场漂移、触摸拖动、方向键、双击归零；iOS 13+ 自动申请「动作与方向」权限；无传感器自动降级触摸

## 验证

本地或线上打开后：`window.__taaInfo()` 应返回 `{hdr:true, valid:true}` 且 `frame` 递增；控制台无报错；手机 HTTPS 打开后确认「姿态视角」可用、横竖屏切换不翻滚、触摸拖动正常。入库时再补根 `index.html` 卡片与 `README.md` 场景行即可。