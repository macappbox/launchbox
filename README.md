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

纯静态站点，无构建步骤、无外部依赖，可离线预览。官网下载的安装包放在 `downloads/`，页面通过相对链接直接指向它。

## 文件结构

```
index.html       页面结构与文案
styles.css       样式（响应式，浅色主题）
script.js        预览切换、移动端导航、滚动渐入
assets/          图标与 WebP 截图（由 docs/ 原图压缩而来）
downloads/       LaunchBox Universal 授权版安装包 Zip
.nojekyll        让 GitHub Pages 原样发布静态文件
build_inline.py / build_deploy.py / deploy.js  本地打包辅助脚本（不参与发布）
```

图片素材来自 LaunchBox 项目 `docs/` 下的真机截图与应用图标，使用 Pillow 缩放并转为 WebP 以控制体积。更新安装包时，直接替换 `downloads/LaunchBox-licensed-universal-macOS14.0.zip` 即可；页面内所有下载入口都指向该文件。
