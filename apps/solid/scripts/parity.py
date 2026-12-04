#!/usr/bin/env python3
import argparse
import io
import json
import re
import subprocess
import time
import xml.etree.ElementTree as ET
from pathlib import Path


def adb(*args):
    return subprocess.check_output(['adb', *args])


def nodes() -> list[ET.Element]:
    result = adb('shell', 'uiautomator', 'dump', '/sdcard/reactive-ns-parity.xml')
    if b'dumped to:' not in result:
        raise RuntimeError(f'No fresh UI hierarchy: {result!r}')
    data = adb('shell', 'cat', '/sdcard/reactive-ns-parity.xml')
    if b'<!DOCTYPE' in data or b'<!ENTITY' in data:
        raise ValueError('UI hierarchy must not contain DTD or entity declarations')
    parser = ET.XMLPullParser(events=('start',))
    parser.feed(data)
    result = []
    for event in parser.read_events():
        if len(event) == 2 and isinstance(event[1], ET.Element) and event[1].tag == 'node':
            result.append(event[1])
    return result


def find(text, field=False):
    for node in nodes():
        if ('EditText' in node.get('class', '')) != field:
            continue
        if node.get('text', '').casefold() == text.casefold() or node.get('content-desc', '').casefold() == text.casefold():
            return node
    raise AssertionError(f'Expected visible text {text!r}')


def tap(text, field=False):
    node = find(text, field)
    x1, y1, x2, y2 = map(int, re.findall(r'\d+', node.get('bounds', '')))
    adb('shell', 'input', 'tap', str((x1 + x2) // 2), str((y1 + y2) // 2))
    time.sleep(0.6)


def capture(package, output):
    output.mkdir(parents=True, exist_ok=True)
    manifest = output / 'manifest.json'
    manifest.write_text(json.dumps({'complete': False, 'package': package}))
    states = []
    adb('shell', 'am', 'force-stop', package)
    adb('shell', 'am', 'start', '-W', '-n', f'{package}/com.tns.NativeScriptActivity')
    time.sleep(2)

    def shot(name, expected):
        try:
            find(expected)
        except AssertionError:
            (output / f'{name}-failed.png').write_bytes(adb('exec-out', 'screencap', '-p'))
            raise
        (output / f'{name}.png').write_bytes(adb('exec-out', 'screencap', '-p'))
        states.append(name)
        print(f'PASS {name} displays {expected!r}', flush=True)

    def back():
        adb('shell', 'input', 'keyevent', '4')
        time.sleep(0.6)

    def swipe():
        adb('shell', 'input', 'swipe', '540', '1850', '540', '650', '400')
        time.sleep(0.6)

    def toggle(label, target):
        label_node = find(label)
        _, top, _, bottom = map(int, re.findall(r'\d+', label_node.get('bounds', '')))
        for node in nodes():
            if 'Switch' not in node.get('class', ''):
                continue
            x1, y1, x2, y2 = map(int, re.findall(r'\d+', node.get('bounds', '')))
            if y1 <= (top + bottom) // 2 <= y2:
                assert (node.get('checked') == 'true') != target, f'{label} starts in the wrong state'
                adb('shell', 'input', 'tap', str((x1 + x2) // 2), str((y1 + y2) // 2))
                time.sleep(0.6)
                matches = [n for n in nodes() if n.get('bounds') == node.get('bounds') and 'Switch' in n.get('class', '')]
                assert matches and (matches[0].get('checked') == 'true') == target, f'{label} did not update'
                return
        raise AssertionError(f'No native switch beside {label!r}')

    def favorite(title):
        title_node = find(title)
        _, top, right, bottom = map(int, re.findall(r'\d+', title_node.get('bounds', '')))
        for node in nodes():
            if node.get('clickable') != 'true' or not node.get('class', '').endswith('ViewGroup'):
                continue
            x1, y1, x2, y2 = map(int, re.findall(r'\d+', node.get('bounds', '')))
            if x1 > right and top <= (y1 + y2) // 2 <= bottom:
                adb('shell', 'input', 'tap', str((x1 + x2) // 2), str((y1 + y2) // 2))
                time.sleep(0.6)
                return
        raise AssertionError(f'No favorite control beside {title!r}')

    def edit(current, replacement):
        for node in nodes():
            if node.get('text') != current or 'EditText' not in node.get('class', ''):
                continue
            x1, y1, x2, y2 = map(int, re.findall(r'\d+', node.get('bounds', '')))
            adb('shell', 'input', 'tap', str((x1 + x2) // 2), str((y1 + y2) // 2))
            adb('shell', 'input', 'keycombination', '113', '29')
            adb('shell', 'input', 'text', replacement.replace(' ', '%s'))
            back()
            return
        raise AssertionError(f'No editable native field containing {current!r}')

    shot('feed', 'All Stories')
    tap('Musicals')
    shot('musicals', 'Book of Mormon')
    tap('Favorites')
    shot('favorites', 'Book of Mormon')
    favorite('Book of Mormon')
    shot('favorites-empty', 'No stories found')
    tap('All Stories')
    favorite('Book of Mormon')
    shot('favorite-restored', 'Book of Mormon')
    tap('Book of Mormon')
    shot('details', 'Item #1')
    for _ in range(12):
        try:
            find('Comments & Discussion')
            break
        except AssertionError:
            swipe()
    tap('Comments & Discussion')
    shot('comments', 'Comments (3)')
    tap('Expand')
    shot('comments-expanded', 'Collapse')
    tap('Write a comment...', field=True)
    adb('shell', 'input', 'text', 'Parity%stest')
    back()
    tap('Post')
    shot('comment-posted', 'Parity test')
    find('Comments (4)')
    tap('✕')
    back()
    tap('Search')
    shot('search', 'NavigationEntry')
    tap('Search primitives…', field=True)
    adb('shell', 'input', 'text', 'zzzzzz')
    back()
    shot('search-empty', 'No matches')
    edit('zzzzzz', 'NavigationEntry')
    shot('search-filtered', 'NavigationEntry')
    tap('NavigationEntry')
    shot('search-details', 'Item #4')
    back()
    back()
    tap('Settings')
    shot('settings', 'Push Notifications')
    toggle('Push Notifications', False)
    toggle('Push Notifications', True)
    tap('Clear 128 MB')
    shot('cache-cleared', 'Cleaned')
    toggle('Dark Theme', True)
    shot('settings-dark', 'Dark Theme')
    from PIL import Image
    dark = Image.open(io.BytesIO(adb('exec-out', 'screencap', '-p'))).convert('RGB')
    assert dark.getpixel((5, 400)) == (26, 26, 26), 'Dark theme did not update the actual page'
    tap('Alex Morgan')
    shot('account', 'PERSONAL DETAILS')
    edit('Alex Morgan', 'Jordan Lee')
    shot('account-edited', 'Jordan Lee')
    swipe()
    tap('Save Changes')
    shot('account-saved', '✓ Changes Saved!')
    back()
    shot('settings-return', 'Push Notifications')
    toggle('Dark Theme', False)
    shot('settings-light', 'Dark Theme')
    manifest.write_text(json.dumps({'complete': True, 'package': package, 'states': states}, indent=2))
    print('Native navigation and editable state checks passed.', flush=True)


def compare(baseline, candidate, output):
    from PIL import Image, ImageChops
    output.mkdir(parents=True, exist_ok=True)
    a_manifest = json.loads((baseline / 'manifest.json').read_text())
    b_manifest = json.loads((candidate / 'manifest.json').read_text())
    assert a_manifest['complete'] and b_manifest['complete'], 'Both captures must finish before comparison'
    assert a_manifest['states'] == b_manifest['states'], 'Captured states differ'
    assert a_manifest['states'], 'No baseline screenshots'
    failures = []
    for name in a_manifest['states']:
        reference = baseline / f'{name}.png'
        actual = candidate / reference.name
        if not actual.exists():
            failures.append(f'{reference.name} missing')
            continue
        a = Image.open(reference).convert('RGB')
        b = Image.open(actual).convert('RGB')
        assert a.size == b.size, f'{reference.name} device sizes differ'
        a = a.crop((0, 128, a.width, a.height - 64))
        b = b.crop((0, 128, b.width, b.height - 64))
        delta = ImageChops.difference(a, b)
        pixels = sum(pixel != (0, 0, 0) for pixel in delta.getdata())
        print(f'{reference.name} differing app pixels = {pixels}')
        if pixels:
            delta.save(output / reference.name)
            failures.append(reference.name)
    assert not failures, f'Visual parity failed for {failures}'


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description='Capture matching NativeScript app states or compare their pixels. Requires adb and a 1080x2400 emulator. Comparison excludes system bars. Capture and comparison require Pillow.')
    commands = parser.add_subparsers(dest='command', required=True)
    record = commands.add_parser('capture')
    record.add_argument('package')
    record.add_argument('output', type=Path)
    diff = commands.add_parser('compare')
    diff.add_argument('baseline', type=Path)
    diff.add_argument('candidate', type=Path)
    diff.add_argument('output', type=Path)
    args = parser.parse_args()
    if args.command == 'capture':
        capture(args.package, args.output)
    else:
        compare(args.baseline, args.candidate, args.output)
