"""生成 GitHub 发布版本：图片转为 base64 文本文件，由 deploy.js 运行时组装。

这样仓库里的每个文件都是纯文本、体积可控，便于通过 GitHub 连接器上传。
运行: python3 build_deploy.py
输出: deploy/
"""
import base64
import re
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent
OUT = ROOT / "deploy"


def b64_text(asset: Path) -> str:
    raw = base64.b64encode(asset.read_bytes()).decode("ascii")
    return "\n".join(raw[i:i + 1000] for i in range(0, len(raw), 1000)) + "\n"


def main() -> None:
    if OUT.exists():
        shutil.rmtree(OUT)
    (OUT / "assets").mkdir(parents=True)

    html = (ROOT / "index.html").read_text(encoding="utf-8")
    # 图片标签改为 data-b64 引用
    html = re.sub(
        r'src="assets/([\w.-]+\.(?:png|webp))"',
        lambda m: 'data-b64="assets/%s.b64"' % m.group(1),
        html,
    )
    html = re.sub(
        r'href="assets/([\w.-]+\.(?:png|webp))"',
        lambda m: 'data-b64="assets/%s.b64"' % m.group(1),
        html,
    )
    html = re.sub(
        r'(<meta property="og:image" content=")assets/[\w.-]+\.(?:png|webp)(")',
        r'\1\2',
        html,
    )
    # 预览图映射改成 .b64 路径
    source = (ROOT / "index.html").read_text(encoding="utf-8")
    json_text = re.search(r'id="preview-assets"[^>]*>(.*?)</script>', source, re.S).group(1)
    mapping = re.sub(
        r'assets/([\w.-]+\.(?:png|webp))',
        lambda m: 'assets/%s.b64' % m.group(1),
        json_text,
    )
    html = re.sub(
        r'(<script id="preview-assets" type="application/json">).*?(</script>)',
        lambda m: m.group(1) + mapping + m.group(2),
        html,
        flags=re.S,
    )
    (OUT / "index.html").write_text(html, encoding="utf-8")

    (OUT / "styles.css").write_text((ROOT / "styles.css").read_text(encoding="utf-8"), encoding="utf-8")
    (OUT / "script.js").write_text((ROOT / "deploy.js").read_text(encoding="utf-8"), encoding="utf-8")
    (OUT / "README.md").write_text((ROOT / "README.md").read_text(encoding="utf-8"), encoding="utf-8")
    (OUT / ".nojekyll").write_text("", encoding="utf-8")

    for asset in sorted((ROOT / "assets").glob("*")):
        if asset.name in {"icon.png", "settings.webp"}:
            continue  # 未被页面引用
        (OUT / "assets" / (asset.name + ".b64")).write_text(b64_text(asset), encoding="utf-8")

    for path in sorted(OUT.rglob("*")):
        if path.is_file():
            print(f"{path.relative_to(OUT)}: {path.stat().st_size / 1024:.0f} KB")


if __name__ == "__main__":
    main()
