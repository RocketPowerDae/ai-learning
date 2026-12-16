"""Export a single-file version of the course with blank progress and local assets.

Run with --web to write index.html for a hosted page that cannot save files: it leaves out the
downloadable workbook and templates and switches exports to copy-and-paste.
"""
from pathlib import Path
import base64
import json
import re
import sys
import zipfile

root = Path(__file__).resolve().parent.parent
dist = root / 'dist'
web = '--web' in sys.argv
args = [a for a in sys.argv[1:] if a != '--web']
out = Path(args[0] if args else ('index.html' if web else 'Mariah_App.zip'))
page = (dist / 'index.html').read_text(encoding='utf8')

def uri(path, mime):
    return 'data:' + mime + ';base64,' + base64.b64encode(path.read_bytes()).decode('ascii')

def stylesheet(match):
    css = (dist / match[1]).read_text(encoding='utf8')
    css = re.sub(r'url\((assets/[^)]+\.ttf)\)', lambda m: 'url(' + uri(dist / m[1], 'font/ttf') + ')', css)
    return '<style>' + css + '</style>'

page = re.sub(r'<link rel="stylesheet" href="([^"]+)">', stylesheet, page)
scripts = re.findall(r'<script defer src="([^"]+)"></script>', page)
page = re.sub(r'<script defer src="([^"]+)"></script>', '', page)
mime = {'.xlsx':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        '.pdf':'application/pdf', '.docx':'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        '.txt':'text/plain','.zip':'application/zip'}
files = {p.name.removeprefix('Mariah_'):uri(p,mime[p.suffix]) for p in sorted((dist/'downloads').iterdir()) if p.suffix in mime}
code = ['window.webBuild=true;'] if web else ['window.embeddedFiles=' + json.dumps(files) + ';']
for name in scripts:
    code.append((dist / name).read_text(encoding='utf8').replace('</script>', '<\\/script>'))
page = page.replace('</body>', '\n'.join('<script>'+s+'</script>' for s in code) + '\n</body>')
for asset, kind in [('mark.svg', 'image/svg+xml'), ('merlot.webp','image/webp')]:
    page = page.replace('assets/'+asset,uri(dist/'assets'/asset,kind))
for lic in sorted((dist/'assets').glob('OFL*.txt')):
    page=page.replace('</body>', '<!--\n'+lic.read_text().replace('--','- -')+'\n-->\n</body>')
if web:
    page = page.replace('<html lang="en">', '<html lang="en" class="web">').replace(',viewport-fit=cover', '')
    page = page.replace('</title>', '</title>\n<meta name="claude:search" content="An eight-week course on how AI assistants work, with 24 short lessons on language models, tokens, context windows, choosing a model and writing prompts. Each lesson has a plain-English explanation, key terms, a sample AI reply with mistakes to find, a quick check and a reflection. It includes a glossary, practice labs with fictional data and portfolio pages. Burgundy and cream design with light and dark modes.">\n<link rel="artifact-thumbnail" href="thumb.jpg">')
    out.write_text(page, encoding='utf8')
    (out.parent/'thumb.jpg').write_bytes((root/'web'/'thumb.jpg').read_bytes())  # link-preview image, published beside the page
    print(out)
    sys.exit()
readme = """AI LEARNING

Everyday use
Double-click AI-Learning-Mariah.html. It opens in your browser and works without internet or any account.

Optional: chat inside the app with ChatGPT Plus or Pro
1. Double-click "Start Plus Chat.command". The first time, right-click it and choose Open.
   If your Mac asks to install developer tools, choose Install and try again afterward.
2. The app opens in your browser at http://127.0.0.1:1455.
3. Open Setup, turn on "Chat here with ChatGPT Plus" and sign in.
Keep the small Terminal window open while you study. Close it when you are done.

Progress is saved separately for each way of opening the app. To move it, use
Progress & backups: download a backup in one and import it in the other.
"""
with zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED) as z:
    z.writestr('AI-Learning-Mariah.html',page)
    z.writestr('Read me first.txt',readme)
    z.writestr('plus-chat/plus_chat.py',(root/'plus-chat'/'plus_chat.py').read_text(encoding='utf8'))
    launcher = zipfile.ZipInfo('Start Plus Chat.command')
    launcher.external_attr = 0o755 << 16  # keep it double-clickable after unzipping
    launcher.compress_type = zipfile.ZIP_DEFLATED
    z.writestr(launcher,(root/'Start Plus Chat.command').read_text(encoding='utf8'))
print(out)
