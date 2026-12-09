"""Download the archival images of "More Than You Know" from Wikimedia Commons, resize them to
900 px and save them as assets/quiz/<key>.jpg. Needs Python 3 with Pillow (pip install pillow).

Usage:  WIKIMEDIA_CONTACT=you@example.org python3 tools/fetch_quiz_images.py [key ...]
        (no keys: every pending image; the contact address is optional but avoids long waits)

Wikimedia rate-limits anonymous downloads (it may ask to wait several minutes between files);
the script waits as asked. Each saved image is taken off the PENDING list in
shared/quiz/data/images.js, so it shows in the game; run `npm test` afterwards.
"""
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'assets', 'quiz')
DATA = os.path.join(ROOT, 'shared', 'quiz', 'data', 'images.js')
# Wikimedia asks automated clients for a contact address and throttles anonymous ones hard.
# Set it in your own shell; it is sent only to Wikimedia and never stored in this repository:
#   WIKIMEDIA_CONTACT=you@example.org python3 tools/fetch_quiz_images.py
CONTACT = os.environ.get('WIKIMEDIA_CONTACT', '').strip()
UA = 'DiasporaDiariesGame/0.1 (https://github.com/JeroenPenninck/DiasporaDiaries' + (f'; {CONTACT}' if CONTACT else '') + ')'
MAX = 900


def read_data():
    src = open(DATA, encoding='utf-8').read()
    pages = dict(re.findall(r"'?([\w-]+)'?: \{\n(?:.*\n)*?\s+page: `\$\{COMMONS\}(File:[^`]+)`", src))
    pending = re.findall(r"'([\w-]+)'", src.split('export const PENDING = [', 1)[1].split('];', 1)[0])
    return pages, pending


def mark_done(key):
    """Remove a key from the PENDING list in images.js once its file is saved."""
    src = open(DATA, encoding='utf-8').read()
    head, rest = src.split('export const PENDING = [', 1)
    body, tail = rest.split('];', 1)
    keys = [k for k in re.findall(r"'([\w-]+)'", body) if k != key]
    lines, line = [], '  '
    for k in keys:
        item = f"'{k}', "
        if len(line) + len(item) > 96:
            lines.append(line.rstrip())
            line = '  '
        line += item
    if line.strip():
        lines.append(line.rstrip())
    new_body = ('\n' + '\n'.join(lines) + '\n') if keys else ''
    open(DATA, 'w', encoding='utf-8').write(head + 'export const PENDING = [' + new_body + '];' + tail)


def fetch(url):
    req = urllib.request.Request(url, headers={'User-Agent': UA})
    for attempt in range(6):
        try:
            return urllib.request.urlopen(req, timeout=120).read()
        except urllib.error.HTTPError as e:
            if e.code not in (429, 503):
                raise
            wait = int(e.headers.get('Retry-After') or 0) or 30 * (attempt + 1)
            print(f'  rate-limited, waiting {wait}s', flush=True)
            time.sleep(wait + 2)
    raise SystemExit(f'gave up on {url}')


def main():
    pages, pending = read_data()
    keys = sys.argv[1:] or pending
    os.makedirs(OUT, exist_ok=True)
    for key in keys:
        title = urllib.parse.unquote(pages[key])
        # Special:FilePath redirects to the original file.
        url = 'https://commons.wikimedia.org/wiki/Special:FilePath/' + urllib.parse.quote(title.split(':', 1)[1])
        print(key, '<-', title, flush=True)
        tmp = os.path.join(OUT, f'.{key}.download')
        open(tmp, 'wb').write(fetch(url))
        im = Image.open(tmp).convert('RGB')
        im.thumbnail((MAX, MAX), Image.LANCZOS)
        im.save(os.path.join(OUT, f'{key}.jpg'), 'JPEG', quality=82, optimize=True, progressive=True)
        os.remove(tmp)
        mark_done(key)
        print('  saved', im.size, flush=True)
        time.sleep(5)


if __name__ == '__main__':
    main()
