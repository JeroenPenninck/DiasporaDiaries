"""Download the archival images of "More Than You Know" from Wikimedia Commons, resize them to
900 px and save them as assets/quiz/<key>.jpg. Needs Python 3 with Pillow (pip install pillow).

Usage:  python3 tools/fetch_quiz_images.py [key ...]     (no keys: every pending image)

Wikimedia rate-limits anonymous downloads (it may ask to wait several minutes between files);
the script waits as asked. After a successful run, remove the keys from PENDING in
shared/quiz/data/images.js and run `npm test`.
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
UA = 'DiasporaDiariesGame/0.1 (educational game prototype)'
MAX = 900


def read_data():
    src = open(DATA, encoding='utf-8').read()
    pages = dict(re.findall(r"'?([\w-]+)'?: \{\n(?:.*\n)*?\s+page: `\$\{COMMONS\}(File:[^`]+)`", src))
    pending = re.findall(r"'([\w-]+)'", src.split('export const PENDING = [', 1)[1].split('];', 1)[0])
    return pages, pending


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
        print('  saved', im.size, flush=True)
        time.sleep(5)


if __name__ == '__main__':
    main()
