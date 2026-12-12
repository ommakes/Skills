"""Regression checks for the bundled browser example. All requests stay local."""
import json
import os
from pathlib import Path

from playwright.sync_api import expect, sync_playwright
from build import build, SCRIPTS

ROOT = Path(__file__).parent
DATA = json.loads((SCRIPTS / 'grid-fixture.json').read_text(encoding='utf-8'))
HTML = (ROOT / 'Vois-shell.html').read_text(encoding='utf-8')
BASE = 'https://vois.test/'
assert build(DATA) == HTML, 'Run build.py to refresh the standalone shell'


def width(page, pixels):
    page.set_viewport_size({'width': pixels, 'height': 800})
    page.wait_for_function('w => layout.region + layout.navWidth + '
                           '(layout.inspector==="push" ? layout.inspectorWidth : 0) === w',
                           arg=pixels)


def test_grid(page):
    # Expected region widths with the inspector closed and open, including exact transitions.
    for w, closed, opened, mode in (
        (320, 320, 320, 'full'), (360, 360, 360, 'full'), (600, 600, 600, 'full'),
        (767, 767, 767, 'full'), (768, 688, 688, 'overlay'), (879, 799, 799, 'overlay'),
        (880, 800, 480, 'push'), (1024, 784, 624, 'push'), (1039, 799, 639, 'push'),
        (1040, 800, 480, 'push'), (1264, 1024, 704, 'push'), (1440, 1200, 880, 'push')
    ):
        width(page, w)
        for state, expected in [('closed', closed), (mode, opened)]:
            trigger = page.locator('[data-project="0"]')
            if state != 'closed':
                trigger.click()
            result = page.evaluate("""() => [
              layout.inspector,layout.region,layout.grid.cols,
              document.querySelector('#region').clientWidth,
              main.scrollWidth-main.clientWidth,nav.scrollWidth-nav.clientWidth]""")
            cols = 4 if expected < 600 else 8 if expected < 1024 else 12
            assert result == [state, expected, cols, expected, 0, 0], (w, result)
            if state != 'closed':
                page.keyboard.press('Escape')
                expect(trigger).to_be_focused()
    page.locator('#collapse').click()
    expect(page.locator('#app')).to_have_attribute('data-nav', 'rail')
    page.locator('#nav [data-do=grid]').click()
    expect(page.locator('#lines i')).to_have_count(12)
    page.locator('#collapse').click()
    page.locator('#nav [data-do=grid]').click()


def test_accessibility(page):
    width(page, 800)
    page.mouse.move(760, 700)
    nav = page.locator('#nav')
    for name in ('Projects', 'Reports', 'Activity', 'Settings'):
        expect(nav.locator(f'[href="#{name}"]')).to_have_accessible_name(name)
    expect(nav.locator('[data-do="grid"]')).to_have_accessible_name('Layout grid')
    page.locator('#nav a[href="#Reports"]').click()
    expect(page).to_have_title('Reports · Vois')
    page.locator('.skip').focus()
    before = page.evaluate('history.length')
    page.keyboard.press('Enter')
    expect(page.locator('main')).to_be_focused()
    assert page.url == BASE + '#Reports' and page.evaluate('history.length') == before
    page.reload()
    expect(page).to_have_title('Reports · Vois')
    page.locator('#nav a[href="#Activity"]').click()
    expect(page).to_have_title('Activity · Vois')
    page.go_back()
    expect(page).to_have_title('Reports · Vois')


def test_settings(page):
    width(page, 360)
    page.locator('#nav [data-do=more]').click()
    page.locator('dialog a[href="#Settings"]').click()
    settings = page.locator('.settings')
    expect(settings).to_have_attribute('data-mode', 'list')
    settings.locator('a[href="#Appearance"]').click()
    expect(settings).to_have_attribute('data-mode', 'detail')
    settings.locator('[data-do=theme]').click()
    expect(page.locator('html')).to_have_attribute('data-theme', 'dark')
    settings.locator('.parent').click()
    expect(settings).to_have_attribute('data-mode', 'list')
    settings.locator('a[href="#Profile"]').click()
    expect(page).to_have_title('Profile · Settings · Vois')
    width(page, 768)
    expect(settings).to_have_attribute('data-mode', 'tabs')
    expect(page.locator('h1')).to_have_text('Settings')
    expect(settings.locator('nav a[aria-current]')).to_have_text('Profile')
    settings.locator('a[href="#Workspace"]').click()
    expect(page).to_have_title('Workspace · Settings · Vois')
    page.add_style_tag(content='.settings nav a {font-size: 60px}')
    width(page, 800)
    expect(settings).to_have_attribute('data-mode', 'picker')
    picker = settings.locator('select')
    picker.focus()
    picker.select_option('Profile')
    expect(page).to_have_title('Profile · Settings · Vois')
    # Changing sections must not throw keyboard focus back to the heading.
    expect(settings.locator('select')).to_be_focused()
    page.reload()
    for w in [1024, 1440, 1920]:
        width(page, w)
        expect(settings).to_have_attribute('data-mode', 'pinned')
        metrics = settings.evaluate("""s => [
          s.clientWidth, s.querySelector('nav').clientWidth, s.querySelector('section').clientWidth,
          s.getBoundingClientRect().left - main.getBoundingClientRect().left,
          main.clientWidth, layout.grid.inner, layout.grid.gutter]""")
        inner, subnav, measure, left, available, target, gap = metrics
        assert abs(inner - target) < 1 and abs(left * 2 + inner - available) < 1
        assert subnav == 200 and abs(measure - min(640, target - gap - subnav)) < 1, metrics
        assert page.url == BASE + '#Profile'
    width(page, 360)
    expect(settings).to_have_attribute('data-mode', 'detail')
    expect(settings.locator('.parent')).to_be_visible()
    expect(page.locator('h1')).to_have_text('Profile')


def test_focus(page):
    width(page, 800)
    page.locator('#search').click()
    page.locator('input').fill('library')
    page.locator('[data-open]').click()
    close = page.locator('#inspector button')
    expect(close).to_be_focused()
    # The non-modal overlay must still allow keyboard access to the project list.
    page.keyboard.press('Shift+Tab')
    expect(page.locator('[data-project="5"]')).to_be_focused()
    expect(page.locator('aside')).to_be_visible()
    for _ in range(6):
        page.keyboard.press('Shift+Tab')
    expect(page.locator('#account')).to_be_focused()
    expect(page.locator('aside')).to_be_hidden()
    page.locator('[data-project="1"]').click()
    page.locator('#search').focus()
    expect(page.locator('aside')).to_be_hidden()
    expect(page.locator('#search')).to_be_focused()
    width(page, 1440)
    row = page.locator('[data-project="2"]')
    row.click()
    page.locator('#search').click()
    expect(page.locator('input')).to_be_focused()
    width(page, 360)
    expect(page.locator('input')).to_be_focused()
    page.keyboard.press('Escape')
    expect(close).to_be_focused()
    assert page.evaluate('nav.inert && document.querySelector("#region").inert')
    page.keyboard.press('Escape')
    expect(row).to_be_focused()


def test_token_change(page):
    # Change the fixture in memory. Both the generated CSS and JS must follow it.
    data = json.loads(json.dumps(DATA))
    data['tokens']['grid']['classes'][1]['min'] = 620
    data['named']['--breakpoint-sm']['value'] = 620
    width(page, 610)
    page.route(BASE + 'custom', lambda route: route.fulfill(content_type='text/html', body=build(data)))
    page.goto(BASE + 'custom')
    expect(page.locator('#search span')).to_be_hidden()
    assert page.evaluate('layout.grid.id') == 'narrow'
    width(page, 620)
    expect(page.locator('#search span')).to_be_visible()
    assert page.evaluate('layout.grid.id') == 'sm'


def test_scrollbar(page):
    # A classic scrollbar takes width from the scrolling page. The guide and the content must still
    # sit on the same track, and that track must stay as wide as the grid says.
    width(page, 1440)
    page.goto(BASE + '#Profile')
    page.add_style_tag(content='.settings{min-height:3000px}')
    assert page.evaluate('main.offsetWidth - main.clientWidth') > 0, 'needs a classic scrollbar'
    page.evaluate('lines.hidden = false')
    page.wait_for_function("app.style.getPropertyValue('--scrollbar') === (main.offsetWidth - main.clientWidth) + 'px'")
    edges = page.evaluate("""() => {
      const s = document.querySelector('.settings').getBoundingClientRect();
      const cols = [...lines.querySelectorAll('i')].map(i => i.getBoundingClientRect());
      return [s.left, s.right, cols[0].left, cols.at(-1).right, layout.grid.inner]
    }""")
    left, right, guideLeft, guideRight, inner = edges
    assert abs(left - guideLeft) < 1 and abs(right - guideRight) < 1, edges
    # The margins stay put, so the scrollbar comes out of the content, never out of one side only.
    bar, region, margin = page.evaluate('[main.offsetWidth - main.clientWidth, layout.region, layout.grid.margin]')
    assert abs((right - left) - min(inner, region - bar - 2 * margin)) < 1, edges


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM', '/usr/bin/chromium'))
        for test in (test_grid, test_accessibility, test_settings, test_focus, test_token_change):
            page = browser.new_page()
            errors = []
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.set_default_timeout(3000)
            page.route('**/*', lambda route: route.fulfill(content_type='text/html', body=HTML))
            page.goto(BASE)
            test(page)
            assert not errors, errors
            page.close()
            print(test.__name__, 'passed')
        browser.close()
        # Headless Chromium hides scrollbars by default. Keep them, as most desktop browsers show them.
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM', '/usr/bin/chromium'),
                                     ignore_default_args=['--hide-scrollbars'])
        page = browser.new_page()
        page.set_default_timeout(3000)
        page.route('**/*', lambda route: route.fulfill(content_type='text/html', body=HTML))
        page.goto(BASE)
        test_scrollbar(page)
        page.close()
        print('test_scrollbar passed')
        browser.close()
