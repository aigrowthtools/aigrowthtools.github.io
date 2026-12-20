"""Optimize generated article image markup without changing source URLs or originals."""
from pathlib import Path
from PIL import Image, ImageOps
import re

ROOT = Path('_site')
SIZES = '(max-width: 575px) calc(100vw - 32px), (max-width: 1199px) 720px, 800px'
variants = {}
for original in ROOT.rglob('assets/img/posts/*.jpg'):
    with Image.open(original) as img:
        source = ImageOps.exif_transpose(img).convert('RGB')
        width, height = source.size
        candidates = []
        for target in sorted(set(min(width, w) for w in (480, 768, 1200))):
            if target < 1:
                continue
            out = original.with_name(f'{original.stem}-{target}w.webp')
            resized = source.copy()
            resized.thumbnail((target, height), Image.Resampling.LANCZOS)
            resized.save(out, 'WEBP', quality=80, method=6)
            candidates.append((out.name, resized.width))
        if candidates:
            key = '/assets/img/posts/' + original.name
            variants[key] = (width, height, candidates)

def attr(tag, name):
    m = re.search(r'(?<![\w-])' + re.escape(name) + r'\s*=\s*(?:"([^"]*)"|\'([^\']*)\'|([^\s>]+))', tag, re.I)
    return next((v for v in m.groups() if v is not None), None) if m else None

def add_attrs(tag, values):
    suffix = '/>' if tag.endswith('/>') else '>'
    return tag[:-len(suffix)].rstrip() + ' ' + ' '.join(f'{k}="{v}"' for k, v in values.items()) + suffix

def image_candidates(url):
    if not url:
        return None
    match = re.fullmatch(r'(?:(https://aitoolgrowth\.com))?(/assets/img/posts/[^/?#]+\.jpg)', url)
    if not match or match.group(2) not in variants:
        return None
    width, height, entries = variants[match.group(2)]
    prefix = (match.group(1) or '') + '/assets/img/posts/'
    return width, height, ', '.join(f'{prefix}{name} {w}w' for name, w in entries)

count = 0
def update_tag(m):
    global count
    tag = m.group(0)
    if tag.lower().startswith('<img'):
        info = image_candidates(attr(tag, 'src'))
        if not info or attr(tag, 'srcset') or attr(tag, 'data-src'):
            return tag
        width, height, srcset = info
        values = {'srcset': srcset, 'sizes': SIZES}
        if not attr(tag, 'width') and not attr(tag, 'height'):
            values.update(width=width, height=height)
        count += 1
        return add_attrs(tag, values)
    if attr(tag, 'rel') == 'preload' and attr(tag, 'as') == 'image' and not attr(tag, 'imagesrcset'):
        info = image_candidates(attr(tag, 'href'))
        if info:
            return add_attrs(tag, {'imagesrcset': info[2], 'imagesizes': SIZES})
    return tag

for page in ROOT.rglob('*.html'):
    original = page.read_text(encoding='utf-8')
    updated = re.sub(r'<(?:img|link)\b(?:[^>"\']|"[^"]*"|\'[^\']*\')*>', update_tag, original, flags=re.I)
    if updated != original:
        page.write_text(updated, encoding='utf-8')
print(f'Responsive images: {len(variants)} originals, {count} rendered image tags.')
if not variants or not count:
    raise RuntimeError('No responsive images were generated or applied.')
