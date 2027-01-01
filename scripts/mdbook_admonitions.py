#!/usr/bin/env python3
"""mdBook preprocessor: renders admonitions to HTML.

Two passes per chapter:

1. MkDocs `!!!` / `???` admonitions are converted to ```admonish fences, so
   source files written in MkDocs style need no prior migration step.
2. Every ```admonish fence (from pass 1, generate-summary.py or hand-written)
   is rendered to the same HTML and classes as mdbook-admonish, which
   theme/css/mdbook-admonish.css styles. Collapsible blocks carry no anchor
   link: an interactive element inside <summary> is a WCAG 4.1.3
   nested-interactive violation.

Syntax supported:

    !!! warning "Optional title"
        Body (indented by 4 spaces).

    ???+ note
        Collapsible (starts open). Body (indented by 4 spaces).

    ??? danger
        Collapsible (starts closed).

Fence syntax (attributes after the type are optional):

    ```admonish warning title="Optional title" collapsible=true
    Body
    ```

Install in book.toml:

    [preprocessor.admonitions]
    command = "python3 ./theme/scripts/mdbook_admonitions.py"
"""
from __future__ import annotations

import html
import json
import re
import sys

# ── Regex patterns ─────────────────────────────────────────────────────────

ADM_RE = re.compile(
    r'^(?P<indent> *)(?P<marker>!!!|\?\?\?\+?)\s*'
    r'(?P<type>[\w-]+)'
    r'(?:\s+(?:"(?P<title>[^"]*)"'
    r'|(?P<title_plain>[^"]\S.*?)))?\s*$')

FENCE_RE = re.compile(r'^(?P<indent> *)(?P<ticks>`{3,})(?P<rest>.*)$')

ADMONISH_RE = re.compile(r'^(?P<indent> *)(?P<ticks>`{3,})admonish(?P<attrs>(?:\s.*)?)$')

ATTR_RE = re.compile(r'(?P<key>[\w-]+)=(?:"(?P<quoted>[^"]*)"|(?P<bare>\S*))|(?P<word>\S+)')

TYPE_MAP = {
    'note': 'note',       'seealso': 'note',
    'abstract': 'abstract', 'summary': 'abstract', 'tldr': 'abstract',
    'info': 'info',       'todo': 'info',
    'tip': 'tip',         'hint': 'tip',        'important': 'tip',
    'success': 'success', 'check': 'success',   'done': 'success',
    'question': 'question', 'help': 'question', 'faq': 'question',
    'warning': 'warning', 'caution': 'warning', 'attention': 'warning',
    'failure': 'failure', 'fail': 'failure',    'missing': 'failure',
    'danger': 'danger',   'error': 'danger',
    'bug': 'bug',
    'example': 'example',
    'quote': 'quote',     'cite': 'quote',
}


def _indent_of(line: str) -> int:
    return len(line) - len(line.lstrip(' '))


def _max_backtick_run(lines: list[str]) -> int:
    best = 0
    for ln in lines:
        m = re.match(r'^ *(`{3,})', ln)
        if m:
            best = max(best, len(m.group(1)))
    return best


def _emit_admonish(atype: str, title: str | None, collapsible: bool,
                   body: list[str]) -> list[str]:
    directive = TYPE_MAP.get(atype.lower(), 'note')
    n = max(3, _max_backtick_run(body) + 1)
    fence = '`' * n
    header = f'{fence}admonish {directive}'
    if title is not None:
        clean = title.replace('`', '').replace('"', "'")
        header += f' title="{clean}"'
    if collapsible:
        header += ' collapsible=true'
    return [header, *body, fence, '']


def _gather_indented(lines: list[str], start: int,
                     body_indent: int) -> tuple[list[str], int]:
    body: list[str] = []
    j = start
    n = len(lines)
    while j < n:
        ln = lines[j]
        if ln.strip() == '':
            body.append('')
            j += 1
            continue
        if _indent_of(ln) >= body_indent:
            body.append(ln[body_indent:])
            j += 1
        else:
            break
    while body and body[-1] == '':
        body.pop()
    while body and body[0] == '':
        body.pop(0)
    return body, j


def _process(lines: list[str]) -> list[str]:
    out: list[str] = []
    i, n = 0, len(lines)
    fence_ticks = 0
    while i < n:
        line = lines[i]
        # Inside a fenced code block — pass through unchanged.
        if fence_ticks:
            out.append(line)
            m = FENCE_RE.match(line)
            if m and len(m.group('ticks')) >= fence_ticks and not m.group('rest').strip():
                fence_ticks = 0
            i += 1
            continue
        # Opening fence — track depth, pass through.
        fm = FENCE_RE.match(line)
        if fm:
            fence_ticks = len(fm.group('ticks'))
            out.append(line)
            i += 1
            continue
        # MkDocs admonition marker.
        m_adm = ADM_RE.match(line)
        if m_adm:
            indent = len(m_adm.group('indent'))
            body_indent = indent + 4
            collapsible = m_adm.group('marker').startswith('???')
            body, j = _gather_indented(lines, i + 1, body_indent)
            out.extend(_emit_admonish(
                m_adm.group('type'),
                m_adm.group('title') or m_adm.group('title_plain'),
                collapsible,
                _process(body),
            ))
            i = j
            continue
        out.append(line)
        i += 1
    return out


def convert_markdown(text: str) -> str:
    return '\n'.join(_process(text.split('\n')))


# ── ```admonish fence → HTML ───────────────────────────────────────────────

def _parse_attrs(attrs: str) -> tuple[str, str, bool]:
    atype, title, collapsible = None, None, False
    for m in ATTR_RE.finditer(attrs):
        if m.group('word'):
            if atype is None:
                atype = m.group('word')
        elif m.group('key') == 'title':
            title = m.group('quoted') if m.group('quoted') is not None else m.group('bare')
        elif m.group('key') == 'collapsible':
            collapsible = (m.group('quoted') or m.group('bare')) == 'true'
    atype = TYPE_MAP.get((atype or 'note').lower(), 'note')
    return atype, title or atype.capitalize(), collapsible


def _unique_id(title: str, used: dict[str, int]) -> str:
    slug = re.sub(r'[^a-z0-9_-]', '', title.lower().replace(' ', '-')) or 'admonition'
    n = used.get(slug, 0)
    used[slug] = n + 1
    return f'admonition-{slug}' + (f'-{n}' if n else '')


def _render_block(aid: str, atype: str, title: str, collapsible: bool,
                  body: list[str]) -> list[str]:
    outer, head = ('details', 'summary') if collapsible else ('div', 'div')
    role = '' if collapsible else ' role="note"'  # <details> allows no role override (axe aria-allowed-role)
    lines = [
        f'<{outer} id="{aid}" class="admonition admonish-{atype}"{role} aria-labelledby="{aid}-title">',
        f'<{head} class="admonition-title">',
        f'<div id="{aid}-title">',
        f'<p>{html.escape(title)}</p>',
        '</div>',
    ]
    if not collapsible:
        lines.append(f'<a class="admonition-anchor-link" href="#{aid}"></a>')
    return lines + [f'</{head}>', '<div>', '', *body, '', '</div>', f'</{outer}>']


def _render(lines: list[str], used: dict[str, int]) -> list[str]:
    out: list[str] = []
    i, n = 0, len(lines)
    while i < n:
        line = lines[i]
        m_adm = ADMONISH_RE.match(line)
        fm = m_adm or FENCE_RE.match(line)
        if not fm:
            out.append(line)
            i += 1
            continue
        ticks = len(fm.group('ticks'))
        j = i + 1
        while j < n:
            close = FENCE_RE.match(lines[j])
            if close and len(close.group('ticks')) >= ticks and not close.group('rest').strip():
                break
            j += 1
        if not m_adm:  # ordinary code block: pass through untouched
            out.extend(lines[i:j + 1])
            i = j + 1
            continue
        indent = m_adm.group('indent')
        body = [ln[len(indent):] if ln.startswith(indent) else ln.lstrip(' ')
                for ln in lines[i + 1:j]]
        atype, title, collapsible = _parse_attrs(m_adm.group('attrs'))
        aid = _unique_id(title, used)  # before the body: ids follow document order
        block = _render_block(aid, atype, title, collapsible, _render(body, used))
        out.extend(indent + ln if ln else '' for ln in block)
        i = j + 1
    return out


def render_markdown(text: str) -> str:
    """Both passes on one chapter's Markdown; ids are unique per call."""
    return '\n'.join(_render(_process(text.split('\n')), {}))


# ── mdBook preprocessor plumbing ───────────────────────────────────────────

def process_chapter(chapter: dict) -> None:
    if chapter.get('content'):
        chapter['content'] = render_markdown(chapter['content'])
    for sub in chapter.get('sub_items', []):
        if isinstance(sub, dict) and 'Chapter' in sub:
            process_chapter(sub['Chapter'])


def main() -> None:
    if len(sys.argv) > 1 and sys.argv[1] == 'supports':
        sys.exit(0)  # 0 = we support this renderer

    data = json.load(sys.stdin)
    _ctx, book = data[0], data[1]

    for item in book['items']:
        if isinstance(item, dict) and 'Chapter' in item:
            process_chapter(item['Chapter'])

    print(json.dumps(book))


if __name__ == '__main__':
    main()
