"""把 source 站点打包成可推送到 GitHub 的纯文本版本。

GitHub 连接器只能推送文本文件，因此将图片以 data URI 内联到 HTML / JS 中。
运行: python3 build_inline.py
输出: dist/ (index.html, styles.css, script.js, README.md, .nojekyll)
"""
import base64
import mimetypes
import re
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent
DIST = ROOT / "dist"

MIME = {
    ".png": "image/png",
    ".webp": "image/webp",
    ".jpg": "image/jpeg",
    ".svg": "image/svg+xml",
}


def data_uri(path: Path) -> str:
    mime = MIME.get(path.suffix.lower()) or mimetypes.guess_type(path.name)[0] or "application/octet-stream"
    encoded = base64.b64encode(path.read_bytes()).decode("ascii")
    return f"data:{mime};base64,{encoded}"


def inline(text: str) -> str:
    def replace(match: re.Match) -> str:
        name = match.group(1)
        asset = ROOT / "assets" / name
        if not asset.exists():
            raise FileNotFoundError(asset)
        return data_uri(asset)

    return re.sub(r"assets/([\w.-]+\.(?:png|webp|jpg|jpeg|svg))", replace, text)


def main() -> None:
    if DIST.exists():
        shutil.rmtree(DIST)
    DIST.mkdir(parents=True)
    for name in ("index.html", "styles.css", "script.js", "README.md", ".nojekyll"):
        source = ROOT / name
        content = source.read_text(encoding="utf-8")
        if name.endswith((".html", ".css", ".js")):
            content = inline(content)
        (DIST / name).write_text(content, encoding="utf-8")
        print(f"{name}: {len(content.encode('utf-8')) / 1024:.0f} KB")


if __name__ == "__main__":
    main()
