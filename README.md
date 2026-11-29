# LaunchBox 官网

LaunchBox 的静态官网源码，托管于 GitHub Pages。

- 在线访问：<https://macappbox.github.io/launchbox/>
- 项目仓库：<https://github.com/macappbox/launchbox>

## 本地预览

```bash
cd site
python3 -m http.server 8000
# 浏览器打开 http://localhost:8000
```

纯静态站点，无构建步骤、无外部依赖，可离线预览。

## 文件结构

```
index.html       页面结构与文案
styles.css       样式（响应式，浅色主题）
script.js        预览切换、移动端导航、滚动渐入
assets/          图标与 WebP 截图（由 docs/ 原图压缩而来）
build_inline.py  将图片内联为 data URI，产出 dist/ 供 GitHub 发布
dist/            发布版本（图片全部内联，纯文本文件）
.nojekyll        让 GitHub Pages 原样发布静态文件
```

图片素材来自 LaunchBox 项目 `docs/` 下的真机截图与应用图标，使用 Pillow 缩放并转为 WebP 以控制体积。GitHub 仓库中的版本由 `build_inline.py` 生成：图片以 data URI 内联在 HTML / JS 中，因此无需额外托管图片，也不会产生外部请求。若修改了源文件，重新执行 `python3 build_inline.py` 即可更新发布版本。
