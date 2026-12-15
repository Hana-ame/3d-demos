# 场景模板 · TEMPLATE

从 `sunlit-park/`（晴翠公园）与 `frost-peak/`（雪岭晨曦）提炼出的**单文件 3D 场景模板**：

- `index.html`：可直接运行的「模板示例」（三层石台 + 悬浮金属球 + 发光晶体 + 两侧石柱），自带完整的**手机姿态观察方案**与**写实渲染方案**，以及一个最小示例场景。
- 目录名以下划线开头，GitHub Pages（Jekyll）默认忽略 `_` 开头的目录，因此不会被发布成公开页面，只作为仓库源码模板保留。

## 已内置、通常不需要改的部分

| 模块 | 内容 |
| --- | --- |
| 渲染 | Three.js r128（cdnjs + jsDelivr 回退）、ACES 色调映射、sRGB 输出、PCFSoft 阴影 |
| 抗锯齿 | TAA 时间抗锯齿：Halton(2,3) 子像素抖动 + 旋转增量重投影历史帧 + 3×3 邻域钳制 + 暗角/抖动 present pass；可用 `window.__taaInfo()` 查看 `{hdr, w, h, frame, valid}` |
| 环境光照 | 天空盒环境抓取（CubeCamera）→ PMREM 预滤波 → `scene.environment`（IBL 环境反射与漫反射天光） |
| 姿态控制 | DeviceOrientation 四元数姿态（含屏幕方向补偿、横屏翻滚修复）、最短弧 slerp、开场漂移、触摸拖动、方向键、双击归零 |
| 授权与降级 | iOS 13+ 点击开启时请求「动作与方向」权限；无传感器 / 桌面自动降级为触摸拖动 |
| HUD | 品牌栏、FPS、传感器状态面板（α/β/γ、频率、屏幕方向）、归零、全屏、隐藏界面、启动面板与 toast |
| 性能 | 静态阴影贴图仅首帧渲染一次（`shadowMap.autoUpdate = false`），WebGL2 下 3072 阴影贴图 / 否则 2048 |

## 新建一个场景

1. 复制 `_template/index.html` 到新目录 `<new-scene>/index.html`（目录名会成为 Pages 路径）。
2. 替换品牌与文案：`<title>`、`.brand-name`、`.brand-sub`、`<h1>`、`.sub`、`.desc` 以及脚本里的两条提示文案（陀螺仪提示、开启 toast）；按需调整 CSS 顶部的 `--leaf / --sun / --ink / --glass`、`body` 背景和 `theme-color`。
3. 调整场景入口：`scene.background`、`scene.fog`、`VIEWPOINT`（相机位置）、`camera.fov` 相关逻辑保持不动。
4. 替换场景区：从 `//  SCENE — 场景内容区` 到 `environment reflection capture + PMREM IBL` 之前的所有代码（天空、灯光、贴图、材质、地形与静态物体）。其中 `std()` 辅助函数、`sun` 方向光阴影参数、`env capture + PMREM IBL + 静态阴影开关` 建议保留。
5. 替换动态区：在 `animation loop` 中找到 `dynamic life` 一段，写入自己的动画（粒子、火焰、烟雾、角色等）；它前面的 `camera` 与后面的 `taa.render()`、`HUD / stats` 均保持不动。
6. 本地 / 线上验证：`window.__taaInfo()` 应为 `{hdr:true, valid:true}` 且 `frame` 持续递增；控制台无报错；手机 HTTPS 打开后确认「姿态视角」可用、横竖屏切换不翻滚、触摸拖动正常。
7. 入库：在根 `index.html` 加场景卡片、`README.md` 场景表加一行，提交并推送。

## 约定

- 单文件自包含，不引入外部模型 / 贴图，资源全部程序化生成（`makeTex()`、`rand()`、`dirPos()` 等工具可直接用）。
- 需要接收 IBL 环境光的材质一律用 `MeshStandardMaterial`（`std({...})` 已带默认 `envMapIntensity: 0.8`），金属 / 水面 / 冰面可单独提高 `envMapIntensity`。
- 会大幅运动的动态物体可能拖出 TAA 残影：保持小幅运动，或降低幅度 / 透明叠层使用 `depthWrite:false`；所有动态 Sprite / 粒子建议在环境抓取时临时 `visible = false`。