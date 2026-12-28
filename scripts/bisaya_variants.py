"""Expand the visible prompts used by Picture.tsx and the science sort generator."""
import json
from collections import defaultdict
from pathlib import Path


def prompt_variants():
    root = Path(__file__).resolve().parents[1]
    pairs = json.loads((root/'src/lib/lesson-translations.json').read_text())
    variants = defaultdict(set)
    for pattern in ('prek1-read-*.json', 'grade*-sci-*.json'):
        for path in sorted((root/'packs').glob(pattern)):
            for lesson in json.loads(path.read_text()).get('lessons', {}).values():
                if not isinstance(lesson, dict):
                    continue
                ask = lesson.get('ask')
                if ask == 'Where is the {w}?' and ask in pairs:
                    template = pairs[ask][1]
                    for word in lesson['words']:
                        if word['w'] not in lesson.get('asks', {}):
                            variants[template].add(template.replace('{w}', word['w']))
                for group in lesson.get('sort', []) or []:
                    if not isinstance(group, dict) or 'cats' not in group:
                        continue
                    source = group.get('ask')
                    if source not in pairs:
                        continue
                    template = pairs[source][1]
                    if '{cat}' in template or '{acat}' in template:
                        for term in group['cats']:
                            variants[template].add(template.replace('{cat}', term).replace('{acat}', term))
    return {key: sorted(values) for key, values in variants.items()}
