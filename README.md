# mindmap · 单页知识图谱

用一个 HTML 文件画一张可搜索、可无损缩放、可分享的知识图谱；没有构建、没有依赖，双击就开。

![首页](docs/home.png)

单个文件里同时装着**样式、内容、连线**三样东西：节点是 `<div>`，位置是 CSS flex 布局，连线是一小段 JS 在页面加载后量一次节点坐标画出来的。改字就是改 HTML，加节点就是复制一行 `<div>`。

## 为什么用 HTML 而不是图

知识图谱最怕两件事：改一个字要重画整张图、放大后糊。用 HTML + CSS 布局画，好处是：

- **可搜索**：`Ctrl+F` 直接找「电势」「高斯定理」，几十个节点里定位一个不用眼睛扫
- **无损缩放**：矢量布局 + 系统字体，投屏、打印、截图都清楚，放到 400% 也不糊
- **可改**：节点是 DOM，复制一段 `<div class="node leaf">` 就多一个知识点；改配色就是改几行 CSS
- **可分享**：一个文件，微信发过去对方双击就看见；也可以直接丢到任意静态托管（GitHub Pages、Vercel、对象存储）

和思维导图软件比，它没有 `.xmind` 那种私有格式，也没有导出水印；和画图工具比，它不用重画。

## 目录结构

```
mindmap/
├── index.html                        入口页：列出所有示例，点进去看
├── links.js                          连线脚本（根 → 分支的总线），所有图谱共用
├── examples/
│   ├── blank.html                    空模板：三个占位节点 + 一条连线
│   ├── physics-electrostatics.html   完整示例：静电学，三条分支
│   └── README.md                     造图手册：class 约定、连线、配色、宽度
├── docs/
│   ├── home.png                      首页截图
│   └── example-physics.png           静电学示例截图
├── LICENSE                           MIT
└── README.md
```

## 示例

| 图谱 | 文件 | 规模 |
| --- | --- | --- |
| 静电学：静电平衡导体的电荷 / 电场 / 电势分布 | [`examples/physics-electrostatics.html`](examples/physics-electrostatics.html) | 31 个节点：1 个根 + 3 条分支 + 27 个二级/叶子 |

![静电学示例](docs/example-physics.png)

这张图原本是给高中/大学物理复习用的，现在留着当**结构示范**：根节点居中，三条彩色分支横排，每条分支内部再嵌套「结论 → 依据 → 细节」三层。它只演示一种排版，不是这个项目的主题。

## 自己做一张

1. 把 `examples/blank.html`（或 `physics-electrostatics.html`）复制出来，`links.js` 放在同级目录（或者把它的内容内联进 `<script>`，这样单文件就能带走）。
2. 改 `.root > .node` 的文字当主题，改每条 `.col` 里的 `.node` / `.node.small` / `.node.leaf` 当内容。
3. 调 `body { width }` 和 `.col { width }` 控制版面，改 `.c1` / `.c2` / `.c3` 换分支颜色。
4. 双击打开，刷新一次让 `links.js` 重新量坐标。

完整规则——class 约定表、连线是怎么算的、任意两节点互联的代码、固定宽度 vs 自适应、配色对照表、打印成 PDF、常见坑——都在 **[`examples/README.md`](examples/README.md)**。

## 用法

```bash
# 直接开
start index.html

# 或者丢进任意静态服务器（file:// 也能跑，起服务只是为了方便手机看）
python -m http.server 8080
```

打印：`Ctrl+P` → 横向 → 缩放 100% → 边距无 → 另存为 PDF，得到一张矢量长图。

## 已知边界

- 连线在页面 `load` 时算一次，改完布局要刷新；窗口尺寸变化后需要重新加载（或按 `examples/README.md` 第 4 节加 `resize` 重绘）。
- 分支之间不画交叉线，默认只有「根 → 分支」的总线；任意节点互联需要自己加 `data-id` 和 pair 数组。
- 没有折叠、没有拖拽、没有编辑模式。要交互式编辑器的话，这个项目不是。

## 相关项目

同系列的独立小工具，每个都能单独用：

| 项目 | 干什么 |
| --- | --- |
| [kg-layout](https://github.com/MJJ01282007/kg-layout) | 按已有 DOM 画知识图谱连线：锚点、贝塞尔/正交、悬停高亮 |

本项目的定位：单文件 HTML 知识图谱，2200px 定宽，SVG 连线。

## License

MIT
