"""Build the offline shell from the same Vois tokens used by appLayout."""
import json
from pathlib import Path

ROOT = Path(__file__).parent
SCRIPTS = ROOT.parents[1] / 'vois-tokens' / 'scripts'


def build(fixture):
    tokens = fixture['tokens']
    named = fixture['named']
    sm = next(c['min'] for c in tokens['grid']['classes'] if c['id'] == 'sm')
    variables = ''.join(f"{k}:{named[k]['value']}px;" for k in
                        ('--region-subnav', '--measure-settings'))
    # CSS container conditions cannot reference custom properties.
    css = (ROOT / 'shell.css').read_text().replace('/*breakpoint-sm*/', f'{sm}px')
    styles = (ROOT / 'vois.css').read_text() + '\n:root{' + variables + '}\n' + css
    layout = (SCRIPTS / 'app-layout.mjs').read_text().split('\n', 1)[1]
    logic = (SCRIPTS / 'grid-logic.mjs').read_text() + '\n' + layout
    source = (logic.replace('export function', 'function') +
              '\nconst tokens=' + json.dumps(tokens) + ';\n' + (ROOT / 'app.js').read_text())
    return (ROOT / 'template.html').read_text().replace(
        '/*styles*/', styles).replace('/*app*/', source)


if __name__ == '__main__':
    data = json.loads((SCRIPTS / 'grid-fixture.json').read_text())
    (ROOT / 'Vois-shell.html').write_text(build(data))
