"""Build the offline shell from the same Vois tokens used by appLayout."""
import json
import re
from pathlib import Path

ROOT = Path(__file__).parent
SCRIPTS = ROOT.parents[1] / 'vois-tokens' / 'scripts'


def read(path):
    # The sources are UTF-8 whatever the platform default is (Windows uses a legacy code page).
    return path.read_text(encoding='utf-8')


def build(fixture):
    tokens = fixture['tokens']
    named = fixture['named']
    sm = next(c['min'] for c in tokens['grid']['classes'] if c['id'] == 'sm')
    variables = ''.join(f"{k}:{named[k]['value']}px;" for k in
                        ('--region-subnav', '--measure-settings'))
    # CSS container conditions cannot reference custom properties.
    css = read(ROOT / 'shell.css').replace('/*breakpoint-sm*/', f'{sm}px')
    styles = read(ROOT / 'vois.css') + '\n:root{' + variables + '}\n' + css
    # The page has no modules: drop every import line, wherever it sits in the file.
    layout = re.sub(r'^import\b.*\n', '', read(SCRIPTS / 'app-layout.mjs'), flags=re.M)
    logic = read(SCRIPTS / 'grid-logic.mjs') + '\n' + layout
    source = (logic.replace('export function', 'function') +
              '\nconst tokens=' + json.dumps(tokens) + ';\n' + read(ROOT / 'app.js'))
    return read(ROOT / 'template.html').replace(
        '/*styles*/', styles).replace('/*app*/', source)


if __name__ == '__main__':
    data = json.loads(read(SCRIPTS / 'grid-fixture.json'))
    (ROOT / 'Vois-shell.html').write_text(build(data), encoding='utf-8')
