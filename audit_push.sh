#!/data/data/com.termux/files/usr/bin/bash
set -e

echo "=== 1. AUDIT ==="
for f in index.html app.js sw.js sound.js buses.json manifest.webmanifest; do
  if [ -f "$f" ]; then
    echo "OK: $f ($(wc -c < "$f") bytes)"
  else
    echo "MISSING: $f"
  fi
done

python3 - <<'PY'
import json, re
from pathlib import Path

# JSON சரிபார்ப்பு
b = Path("buses.json")
if b.exists():
    data = json.loads(b.read_text(encoding="utf-8"))
    buses = data.get("buses", data if isinstance(data, list) else [])
    print(f"buses.json valid: {len(buses)} items")

# index.html-இல் sound.js இணைப்பு & auto bug fix
idx = Path("index.html")
if idx.exists():
    html = idx.read_text(encoding="utf-8")
    if "sound.js" not in html:
        tag = '  <script src="./sound.js?v=audit-1"></script>\n'
        if re.search(r'<script[^>]*src=["\']\.?/app\.js[^"\']*["\'][^>]*></script>', html):
            html = re.sub(r'(<script[^>]*src=["\']\.?/app\.js[^"\']*["\'][^>]*></script>)', tag + r'\1', html, count=1)
        elif "</body>" in html:
            html = html.replace("</body>", tag + "</body>", 1)
        else:
            html += "\n" + tag
        idx.write_text(html, encoding="utf-8")
        print("FIXED: Added sound.js to index.html")
    else:
        print("OK: index.html already has sound.js")

# sw.js cache name & sound.js சரிபார்ப்பு
sw = Path("sw.js")
if sw.exists():
    s = sw.read_text(encoding="utf-8")
    changed = False
    if "sound.js" not in s:
        s = re.sub(r'(app\.js[\'"])', r'\1, \'./sound.js\'', s, count=1)
        changed = True
    if changed:
        sw.write_text(s, encoding="utf-8")
        print("FIXED: Added sound.js to sw.js")
PY

echo "=== 2. JS SYNTAX CHECK ==="
if command -v node >/dev/null 2>&1; then
  node --check app.js && echo "app.js syntax OK"
  node --check sound.js && echo "sound.js syntax OK"
  node --check sw.js && echo "sw.js syntax OK"
else
  echo "node not installed (skipping --check)"
fi

echo "=== 3. GIT STATUS & PUSH ==="
git status -s
git add -A
if ! git diff --cached --quiet; then
  git commit -m "Audit & auto-fix PWA files before deploy"
  git push -u origin HEAD
else
  echo "No changes to push."
fi
