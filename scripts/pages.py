#!/usr/bin/env python3
"""Build the folder that GitHub Pages serves.

    python3 scripts/pages.py <out-dir> <site-url>

Copies dist/ as it is, then adds the link-preview image and the tags that
messaging apps read when the link is shared. The site address is needed
because a preview image has to be given as a full web address.
"""
import shutil
import sys
from html import escape
from pathlib import Path

if len(sys.argv) != 3:
    sys.exit(__doc__)
root = Path(__file__).resolve().parent.parent
out, url = Path(sys.argv[1]), sys.argv[2].rstrip('/') + '/'

shutil.copytree(root / 'dist', out, dirs_exist_ok=True)
shutil.copy(root / 'web' / 'thumb.jpg', out / 'thumb.jpg')
(out / '.nojekyll').write_text('')  # serve the files as they are

about = 'How models work, tokens, choosing a model and writing prompts that get what you need. 8 weeks, 24 lessons.'
tags = ''.join('\n' + t for t in [
    f'<meta name="description" content="{escape(about)}">',
    '<meta property="og:type" content="website">',
    '<meta property="og:title" content="AI Learning">',
    f'<meta property="og:description" content="{escape(about)}">',
    f'<meta property="og:url" content="{escape(url)}">',
    f'<meta property="og:image" content="{escape(url)}thumb.jpg">',
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    '<meta name="twitter:card" content="summary_large_image">',
])
page = (out / 'index.html').read_text(encoding='utf-8')
mark = '</title>'
if page.count(mark) != 1:
    sys.exit('index.html should have exactly one <title>.')
(out / 'index.html').write_text(page.replace(mark, mark + tags), encoding='utf-8')
print(f'Site written to {out} for {url}')
