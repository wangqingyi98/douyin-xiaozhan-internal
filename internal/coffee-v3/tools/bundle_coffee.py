"""Build a self-contained cappuccino game with the local scripts and artwork."""
import argparse, re
from base64 import b64encode
from pathlib import Path

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("output", type=Path)
args = parser.parse_args()
base = Path(__file__).resolve().parents[1] / "games" / "cappuccino"
html = (base / "index.html").read_text(encoding="utf8")
style = (base / "cafe.css").read_text(encoding="utf8")
html = html.replace('<link rel="stylesheet" href="cafe.css">', f"<style>{style}</style>")
scripts=re.findall(r'<script src="([a-zA-Z_0-9-]+\.js)"></script>',html)
if not scripts or len(scripts)!=len(set(scripts)):
    raise ValueError("Missing or repeated script")
for script in scripts:
    tag = f'<script src="{script}"></script>'
    if html.count(tag) != 1:
        raise ValueError(f"Expected one local script tag for {script}")
    code = (base / script).read_text(encoding="utf8")
    html = html.replace(tag, f"<script>{code}</script>")
for asset in ("milk.png", "bar.png", "station.png"):
    if asset not in html:
        raise ValueError(f"Missing asset reference for {asset}")
    image = b64encode((base / asset).read_bytes()).decode("ascii")
    html = html.replace(asset, f"data:image/png;base64,{image}")
with args.output.open("x", encoding="utf8", newline="\r\n") as file:
    file.write(html)
