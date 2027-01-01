import contextlib
import importlib.util
import io
import json
from pathlib import Path
import re
import sys
import unittest
from unittest import mock


SCRIPT = Path(__file__).with_name('mdbook_admonitions.py')
SPEC = importlib.util.spec_from_file_location('mdbook_admonitions', SCRIPT)
admonitions = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(admonitions)
render = admonitions.render_markdown


class RenderTests(unittest.TestCase):
    def test_default_title_note(self):
        out = render('```admonish\nBody\n```')
        self.assertIn('class="admonition admonish-note"', out)
        self.assertIn('<p>Note</p>', out)
        self.assertIn('\nBody\n', out)

    def test_titled_warning_escaped_and_slugged(self):
        out = render('```admonish warning title="Keys & <secrets>"\nx\n```')
        self.assertIn('class="admonition admonish-warning"', out)
        self.assertIn('<p>Keys &amp; &lt;secrets&gt;</p>', out)
        self.assertIn('id="admonition-keys--secrets"', out)

    def test_collapsible_has_no_interactive_summary(self):
        out = render('```admonish tip title="T" collapsible=true\nx\n```')
        self.assertIn('<details', out)
        summary = re.search(r'<summary\b.*?</summary>', out, re.S).group(0)
        self.assertNotIn('<a', summary)
        self.assertNotIn('role=', re.search(r'<details[^>]*>', out).group(0))

    def test_nested_admonitions(self):
        out = render('````admonish note title="Outer"\n```admonish danger title="Inner"\ny\n```\n````')
        self.assertIn('admonish-note', out)
        self.assertIn('admonish-danger', out)
        self.assertNotIn('```', out)

    def test_code_block_inside_longer_fence_kept(self):
        out = render('````admonish info\n```bash\necho hi\n```\n````')
        self.assertIn('```bash\necho hi\n```', out)
        self.assertIn('admonish-info', out)

    def test_duplicate_titles_get_suffix(self):
        out = render('```admonish note title="X"\na\n```\n\n```admonish note title="X"\nb\n```')
        self.assertIn('id="admonition-x"', out)
        self.assertIn('id="admonition-x-1"', out)

    def test_mkdocs_collapsible_input(self):
        out = render('??? info "T"\n    Body\n')
        self.assertIn('<details', out)
        self.assertIn('<p>T</p>', out)

    def test_ordinary_code_block_untouched(self):
        src = '````markdown\n```admonish note\nx\n```\n````'
        self.assertEqual(render(src), src)

    def test_indentation_kept(self):
        out = render('- item\n\n    ```admonish note\n    Body\n    ```')
        for line in out.split('\n')[2:]:
            self.assertTrue(line == '' or line.startswith('    '), line)

    def test_json_round_trip(self):
        book = {'items': [{'Chapter': {
            'name': 'A', 'content': '!!! note\n    top\n',
            'sub_items': [{'Chapter': {'name': 'B', 'content': '```admonish bug\nsub\n```',
                                       'sub_items': []}}, 'Separator'],
        }}]}
        stdout = io.StringIO()
        with mock.patch.object(sys, 'argv', ['x']), \
                mock.patch.object(sys, 'stdin', io.StringIO(json.dumps([{}, book]))), \
                contextlib.redirect_stdout(stdout):
            admonitions.main()
        out = json.loads(stdout.getvalue())
        chapter = out['items'][0]['Chapter']
        self.assertIn('admonish-note', chapter['content'])
        self.assertIn('admonish-bug', chapter['sub_items'][0]['Chapter']['content'])
        self.assertEqual(chapter['sub_items'][1], 'Separator')


if __name__ == '__main__':
    unittest.main()
