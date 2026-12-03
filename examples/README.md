# 怎么造一张图谱

一个文件 = 一张图。没有数据文件、没有模板引擎：**节点就是 DOM，位置就是 CSS 布局，连线是一小段 JS 现算的**。
照着这份文档改 `blank.html`，十分钟能出一张。

```
examples/
  blank.html                    空模板，三个节点一条线
  physics-electrostatics.html   完整例子（31 个节点、三条分支）
  README.md                     本文件
../links.js                    连线脚本，两个页面共用
```

---

## 1. 最小的骨架

```html
<body>
  <svg id="links" style="position:absolute;left:0;top:0;pointer-events:none;z-index:1"></svg>

  <!-- 根节点：只能有一个 -->
  <div class="root" style="position:relative;z-index:2">
    <div class="node">中心主题</div>
  </div>

  <div class="gap"></div>

  <!-- 分支区：几个 .col 就是几条分支 -->
  <div class="row branches" style="justify-content:center;position:relative;z-index:2">
    <div class="col c1" style="width:420px">
      <div class="node">分支一</div>
      <div class="line"></div>
      <div class="node small">这一层写结论</div>
      <div class="line"></div>
      <div class="node leaf">最细一层写理由、公式、例子</div>
    </div>
  </div>

  <script src="../links.js"></script>
</body>
```

`z-index` 那两行别删：SVG 垫在底层（`z-index:1`），节点浮在上面（`z-index:2`），否则线会盖住字。

---

## 2. class 约定（照着抄就对了）

| 选择器 | 作用 | 谁在用 |
| --- | --- | --- |
| `.root > .node` | 唯一的根节点，蓝色渐变、居中 | `links.js` 取它当连线起点 |
| `.row.branches > .col > .node` | 三条分支的**标题节点**，按 DOM 顺序编号 | `links.js` 取它们的中心 x 坐标 |
| `.col` | 一条纵向分支，内部所有节点上下排列并居中 | 纯布局 |
| `.col.c1` / `.c2` / `.c3` | 给整条分支换色（橙 / 绿 / 紫），选择器是 `.c1 .node`，所以子节点也继承边框色 | 纯样式 |
| `.row` | 横向排列容器；分支内部还能再套一层 `.row` 放两列 `.col` | 纯布局 |
| `.node` | 一级节点，19px 粗体，白字 | — |
| `.node.small` | 二级节点，15px，稍暗背景 | — |
| `.node.leaf` | 叶子节点，13.5px 常规字重，可换行（`max-width:300px`），左对齐 | — |
| `.line` | 一段 1px × 22px 的竖直短线，把上下两个节点连起来 | 纯 CSS，不经过 JS |
| `.gap` | 20px 竖向留白，用来断开两组节点 | 纯布局 |
| `.hl` / `.hl2` / `.hl3` | 行内高亮：黄 / 绿 / 蓝 | 在文字里 `<b class="hl">` 用 |

**加节点**：复制一个 `<div class="node leaf">…</div>`，粘贴到同一条 `.col` 里，前后补 `<div class="line"></div>` 连上。
**加分支**：复制整个 `<div class="col c1">…</div>` 块，把 `c1` 改成 `c2` 换色，宽度改小一点。
**层级更深**：把 `.node.leaf` 换成一个 `<div class="row">` 再套两个 `.col`（看 `physics-electrostatics.html` 里「实心导体 / 空腔」那段）。

---

## 3. 连线怎么来的

`links.js` 只有 50 行，做一件事：**页面 `load` 之后**量一次根节点和分支标题的位置，用 `<path>` 画「根 → 总线 → 每条分支」的直角连线。

```js
var rootNode = document.querySelector('.root > .node');
var cols = document.querySelectorAll('.row.branches > .col > .node');
var colors = ['#f0883e', '#3fb950', '#a371f7'];   // 按分支顺序上色
```

所以：

- **分支标题必须是 `.row.branches` 的直接子 `.col` 的第一个 `.node`**，否则那根竖线接不上。
- 只有一个分支也正常；超过三个分支，第四个开始是默认灰色 `#30363d`——把 `colors` 数组加长即可。
- 分支内部节点之间的线不归 JS 管，是手写的 `.line`。**改完布局，刷新页面**，线会自动重新量（它按 `scrollWidth` / `getBoundingClientRect()` 算，不是硬编码坐标）。
- 想在任意两个节点之间连线（不是根到分支）？给节点加 `id`，在 `links.js` 末尾追加：

```js
// 任意节点互联：pairs = [['起点id','终点id'], ...]
var pairs = [['intro', 'formula'], ['formula', 'example']];
function ctr(id) {
  var b = document.getElementById(id).getBoundingClientRect();
  return { x: b.left + b.width / 2, y: b.top + b.height / 2 };
}
pairs.forEach(function (p) {
  var a = ctr(p[0]), b = ctr(p[1]);
  line(a.x, a.y, b.x, b.y, '#58a6ff');
});
```

（`line()` 就是文件里那个函数；坐标是视口坐标，页面滚动时另加 `window.scrollX / scrollY`。）

---

## 4. 宽度与布局

物理示例是**固定 2200px**：三列 660 + 660 + 620，加两个 26px 间距、左右各 40px 内边距，刚好 2200。

```css
body { width: 2200px; min-height: 700px; padding: 48px 40px 56px; }
.col  { width: 660px; }      /* 分支宽度，写在 style 属性里 */
```

固定宽度的好处是投屏、截图、打印都是一版到底，不会因为窗口大小换行错位。缺点是屏幕窄的时候要横向滚动。

**想自适应**（比如嵌进网页）：

```css
body { width: auto; max-width: 2200px; margin: 0 auto; padding: 40px 24px; }
.row  { flex-wrap: wrap; }        /* 窄屏分支自动换行 */
```

注意 `links.js` **只在 load 时量一次**。窗口尺寸变了要重画，把文件里的绘制逻辑包一层：

```js
function draw() { /* 原来的全部绘制代码，开头先 svg.innerHTML = ''; */ }
window.addEventListener('load', draw);
window.addEventListener('resize', draw);
```

（`svg.innerHTML = ''` 不能省，否则每次 resize 都会叠一层旧线。）

---

## 5. 配色

所有颜色都是写死的十六进制，全文搜替换即可。当前这套是 GitHub 深色：

| 用途 | 值 | 在哪 |
| --- | --- | --- |
| 页面底色 | `#0e1117` | `body { background }` |
| 节点背景 | `#161b22` / 更深 `#12171e` / `#0d1117` | `.node` / `.small` / `.leaf` |
| 节点边框、分隔线 | `#30363d`、`#21262d` | `.node`、`.line`、`.foot` |
| 正文 | `#e6edf3`；次要 `#b8c4d0`；弱化 `#7d8590` | — |
| 主题蓝（根、标题） | `#58a6ff`，渐变 `#1f6feb → #388bfd` | `h1`、`.root > .node` |
| 分支 1 橙 | `#f0883e`，渐变 `#9e4a11 → #bb5a18` | `.c1` |
| 分支 2 绿 | `#3fb950`，渐变 `#1a7f37 → #238636` | `.c2` |
| 分支 3 紫 | `#a371f7`，渐变 `#6e40c9 → #8250df` | `.c3` |
| 行内高亮 | 黄 `#ffd33d` / 绿 `#7ee787` / 蓝 `#79c0ff` | `.hl` / `.hl2` / `.hl3` |

换浅色主题至少改四处：`body` 背景 + `color`、`.node` 的 `background` / `border-color` / `color`、`.line` 的 `background`、`links.js` 里的 `colors` 数组和总线颜色 `#30363d`。

---

## 6. 打印 / PDF

`Ctrl+P` 选「另存为 PDF」、横向、缩放 100%、边距无，就能得到一张完整的矢量长图。要更精细：

```css
@media print {
  body { width: 2200px; background: #fff; }
  @page { size: 2200px 1400px; margin: 0; }
}
```

---

## 7. 单个文件带走

`examples/` 下的页面用 `<script src="../links.js">` 引用根目录的脚本，所以单独拷走一个 HTML，连线会失效。两种做法：

- 把 `links.js` 拷到和 HTML 同级，改成 `<script src="links.js">`；
- 或者把 `links.js` 的内容整段内联进 `<script>…</script>`（它不依赖任何东西，直接贴）。

---

## 8. 常见坑

- **线是歪的 / 少一根**：分支标题不是 `.row.branches > .col > .node` 的结构；或者节点用了 `display:none`，量出来是 0。
- **刷新后线位置还是老样子**：浏览器缓存了 `links.js`，`Ctrl+F5`。改布局后线不会自己动，必须刷新。
- **节点文字换行把布局撑坏**：`.node` 是 `white-space:nowrap`，长句用 `.node.leaf`（它允许换行）。
- **页面出现横向滚动条**：`body` 的 `width` 比内容窄，或者某条 `.col` 的 `width` 加起来超了。
