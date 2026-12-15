# 3D 交互场景合集

十五个基于 Three.js 的纯静态 3D 场景，通过 GitHub Pages 发布。

在线访问：https://hana-ame.github.io/3d-demos/

## 场景

| 目录 | 场景 | 操作 |
| --- | --- | --- |
| `castle/` | 灰岩古堡 · 中世纪城堡 3D 游览 | WASD 移动，鼠标环顾 |
| `foundry-1958/` | 红厂 · 1958 工业遗址 3D 第一人称游览 | WASD 移动，鼠标环顾 |
| `ocean-planet/` | 水世界 · 气态巨星的海洋卫星 | WASD 移动，Space 上升，Shift/C 下潜，滚轮调速，H 切换 HUD |
| `aurora-station/` | 极光观测站 · AURORA-7 极夜冰原观测前哨 | WASD 移动，鼠标环顾，Shift 奔跑，F 手电，H 隐藏界面，M 风声 |
| `neon-alley/` | 不夜巷 · NEON ALLEY 雨夜霓虹街区 | WASD 移动，鼠标环顾，Shift 疾走，T 自动漫游，R 雨，H 隐藏界面，M 声音 |
| `aether-gate/` | 星渊之门 · AETHER GATE 星海电影级特效场景 | 拖拽环绕，滚轮缩放，Space 启动星门，双击画面释放脉冲，R 重置视角，A 自动巡航，音效/全屏按钮 |
| `sunlit-park/` | 晴翠公园 · SUNLIT PARK 写实风格公园（手机姿态 / 触摸） | 手机：开启姿态视角后转动手机环顾，或触摸拖动、双击归零；桌面：鼠标拖动 / 方向键，R 归零，H 隐藏界面 |
| `frost-peak/` | 雪岭晨曦 · FROST PEAK 写实风格高山雪原观景台（手机姿态 / 触摸） | 手机：开启姿态视角后转动手机环顾，或触摸拖动、双击归零；桌面：鼠标拖动 / 方向键，R 归零，H 隐藏界面 |
| `colosseum/` | 罗马斗兽场 · COLOSSEUM 写实风格黄昏斗兽场广场（手机姿态 / 触摸） | 手机：开启姿态视角后转动手机环顾，或触摸拖动、双击归零；桌面：鼠标拖动 / 方向键，R 归零，H 隐藏界面 |
| `stonehenge/` | 巨石阵 · STONEHENGE 写实风格黎明星空下的史前巨石阵（手机姿态 / 触摸） | 手机：开启姿态视角后转动手机环顾，或触摸拖动、双击归零；桌面：鼠标拖动 / 方向键，R 归零，H 隐藏界面 |
| `cape-of-good-hope/` | 好望角 · CAPE OF GOOD HOPE 写实风格黄昏落日下的南非好望角海岸（手机姿态 / 触摸） | 手机：开启姿态视角后转动手机环顾，或触摸拖动、双击归零；桌面：鼠标拖动 / 方向键，R 归零，H 隐藏界面 |
| `horn-of-africa/` | 东非之角 · HORN OF AFRICA 写实风格黄金时刻的索马里半岛尖端红崖浅湾（手机姿态 / 触摸） | 手机：开启姿态视角后转动手机环顾，或触摸拖动、双击归零；桌面：鼠标拖动 / 方向键，R 归零，H 隐藏界面 |
| `tesseract-bookshelf/` | TESSERACT · 星际穿越书柜 | 自动电影导览，拖拽环绕，滚轮缩放，Space 切换导览/自由视角，1–4 / ←→ 切章，S 声音，F 全屏 |
| `genshin-style/` | 风起原野 · WINDRISE VALE 动漫风开放世界（卡通渲染） | WASD 移动，鼠标环顾，Space 跳跃 / 空中展开风之翼滑翔，Shift 冲刺，E 风涡，Q 元素爆发，滚轮缩放，H 隐藏界面，M 风声 |
| `asuno-yozora/` | 明日的夜空哨戒班 · 暮色夜空下落 3D 场景 | 拖拽环绕，滚轮缩放，Space 骤降，R 重置视角，A 自动旋转，M 音效，F 全屏 |

## 模板

`_template/index.html` 是从 `sunlit-park/` 与 `frost-peak/` 提炼的单文件 3D 场景模板（手机姿态观察方案 + TAA / PMREM IBL / 静态阴影渲染外壳 + 一个最小示例场景）。**新场景只需要修改文件顶部的 `SCENE MODEL` 区块**：`meta` 文案主题、`env` 天空 / 雾 / 太阳与灯光参数、`build(ctx)` 建模、`ctx.onFrame` 动态；天空、灯光、阴影、环境反射、抗锯齿、姿态控制与 HUD 全部由外壳自动完成。目录以下划线开头，不会被 GitHub Pages 发布，详见 `_template/README.md`。

## 技术

每个场景都是自包含的单文件 HTML，通过 CDN 加载 Three.js（多数场景为 r128，星渊之门、明日的夜空哨戒班与星际穿越书柜为 r0.160.0 importmap 版本；部分场景还使用 Tailwind CSS / Lucide 图标）。无需构建步骤，无需 npm 依赖。页面需要联网以加载 CDN 资源，建议使用桌面浏览器。

`sunlit-park/` 与 `frost-peak/` 额外支持手机姿态控制：使用 DeviceOrientation（iOS 13+ 会请求「动作与方向」授权，Android Chrome 直接可用），需在 HTTPS（GitHub Pages）下用系统浏览器打开；无传感器时自动降级为触摸拖动。两场景共用同一套观察与渲染方案：四元数 + slerp 的姿态映射与屏幕方向补偿、TAA 时间抗锯齿、ACES 色调映射、PMREM 天空环境光照（IBL）、静态高分辨率阴影、接触 AO 与轻微暗角；场景采用 PBR 材质、方向光阴影、程序化贴图与实例化植被，所有资源在本地生成，无外部模型 / 贴图依赖。`frost-peak/` 在其上新增降雪粒子、炭火闪烁、炊烟与冰湖飞鸟等动态元素。`colosseum/` 由 `_template/index.html` 模板生成，仅编写了 `SCENE MODEL`（程序化石灰华贴图、三层拱洞挤出立面、椭圆环檐口与阁楼、内墙 / 竞技场 / 广场、纺锤形丝柏、凯旋门与飞鸟），其余引擎与交互完全复用模板。`stonehenge/` 同样由该模板生成，仅写 `SCENE MODEL`：圆角挤出并顶点扰动的砂岩立柱 / 横楣、外圈柱环与残拱、五座三石塔马蹄形布局、蓝砂岩圈与内马蹄、祭坛石 / 屠石 / 踵石、起伏草地丘陵、远景林线、贴地薄雾与盘旋寒鸦。`cape-of-good-hope/` 同样由该模板生成，仅写 `SCENE MODEL`：多椭圆掩膜合成的地形高度场与顶点着色海崖草甸、带凹凸波光的深蓝大西洋海面、岬角山顶红顶白灯塔与暖色灯晕、刻有坐标的木牌、海蚀礁柱、凡波斯灌木、海鸥与高空云层。`horn-of-africa/` 同样只写 `SCENE MODEL`：多椭圆掩膜合成的赤红海崖台地、沙嘴与远岬地形及岩层顶点着色、深海凹凸波光上叠加的绿松石浅湾透明层、悬挂白色三角帆的阿拉伯帆船、金合欢伞形树冠与叶簇噪点贴图、刻有坐标的木牌、海蚀礁柱、海鸥与高空云层。

## 发布

GitHub Pages 从 `main` 分支根目录直接发布（不使用 GitHub Actions workflow）。
