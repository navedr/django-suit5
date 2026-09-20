// Run with Playwright available on NODE_PATH: node suit5/tests/menu_filter.browser.cjs
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require('playwright');
const staticRoot = path.resolve(__dirname, '../static/suit5');

function menu(id) {
    return `<input type="search" data-nav-filter="left-nav-${id}">
    <nav class="left-nav" id="left-nav-${id}"><ul class="nav">
      <li class="nav-item"><a class="nav-link"><span>Home</span></a></li>
      <li class="nav-item"><a class="nav-link nav-link-parent" href="#${id}-auth" data-bs-toggle="collapse" aria-expanded="false"><span>Authentication</span></a>
        <div class="collapse" id="${id}-auth"><ul class="nav-submenu">
          <li class="nav-item"><a class="nav-link" href="#users"><span>Users</span></a></li>
          <li class="nav-item"><a class="nav-link" href="#groups"><span>Groups</span></a></li>
        </ul></div>
      </li>
      <li class="nav-item separator"></li>
      <li class="nav-item"><a class="nav-link nav-link-parent" href="#${id}-catalog" data-bs-toggle="collapse" aria-expanded="true"><span>Catalog</span></a>
        <div class="collapse show" id="${id}-catalog"><ul class="nav-submenu">
          <li class="nav-item"><a class="nav-link active" href="#books"><span>Books</span></a></li>
        </ul></div>
      </li>
    </ul><p class="nav-filter-empty" role="status" hidden>No matching navigation items.</p></nav>`;
}

(async () => {
    const browser = await chromium.launch({ channel: 'chrome', headless: true });
    try {
        for (const mobile of [false, true]) {
            const page = await browser.newPage({ viewport: { width: mobile ? 390 : 1280, height: 800 }, hasTouch: mobile });
            const errors = [];
            page.on('pageerror', error => errors.push(error.message));
            await page.setContent(`<div id="suit-left">${menu('desktop')}</div><div id="sidebarOffcanvas">${menu('mobile')}</div>`);
            await page.addStyleTag({ path: path.join(staticRoot, 'bootstrap5/css/bootstrap.min.css') });
            await page.addStyleTag({ path: path.join(staticRoot, 'css/suit.css') });
            await page.addScriptTag({ path: path.join(staticRoot, 'js/jquery-3.7.1.min.js') });
            await page.addScriptTag({ path: path.join(staticRoot, 'bootstrap5/js/bootstrap.bundle.min.js') });
            await page.evaluate(() => { window.Suit = { $: window.jQuery }; });
            await page.addScriptTag({ path: path.join(staticRoot, 'js/suit.js') });
            await page.waitForFunction(() => !!window.jQuery.fn.suit_nav_filter);
            // Wait for jQuery's document-ready initializer.
            await page.evaluate(() => new Promise(resolve => window.jQuery(resolve)));
            const id = mobile ? 'mobile' : 'desktop';
            const nav = page.locator(`#left-nav-${id}`);
            const input = page.locator(`[data-nav-filter="left-nav-${id}"]`);
            const panel = page.locator(`#${id}-auth`);
            const toggle = nav.locator('.nav-link-parent').first();
            assert.equal(await panel.isVisible(), false);
            if (!mobile) {
                await toggle.hover();
                assert.equal(await panel.isVisible(), true);
            }
            await input.fill('  uSeRs  ');
            assert.equal(await panel.isVisible(), true);
            assert.equal(await nav.getByText('Users', { exact: true }).isVisible(), true);
            assert.equal(await nav.getByText('Groups', { exact: true }).isVisible(), false);
            assert.equal(await nav.getByText('Catalog', { exact: true }).isVisible(), false);
            assert.equal(await nav.getByText('Home', { exact: true }).isVisible(), false);
            assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
            assert.equal(await panel.evaluate(el => getComputedStyle(el).position), 'static');
            await toggle.click();
            assert.equal(await panel.getAttribute('class'), 'collapse', 'Filtering must not toggle Bootstrap collapse state');
            assert.equal(await panel.isVisible(), true);
            await input.fill('Authentication');
            assert.equal(await nav.getByText('Groups', { exact: true }).isVisible(), true);
            await input.fill('not-a-menu-item');
            assert.equal(await nav.locator('[role="status"]').isVisible(), true);
            await input.press('Escape');
            assert.equal(await input.inputValue(), '');
            assert.equal(await panel.isVisible(), false);
            assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
            assert.equal(await page.locator(`#${id}-catalog`).isVisible(), true);
            assert.equal(await nav.locator('[role="status"]').isVisible(), false);
            assert.equal(await nav.getByText('Home', { exact: true }).isVisible(), true);
            await input.fill('books');
            await input.fill('');
            assert.equal(await panel.isVisible(), false);
            assert.equal(await toggle.getAttribute('data-bs-toggle'), 'collapse');
            if (mobile) {
                await toggle.click();
                await page.waitForFunction(id => document.getElementById(id).classList.contains('show'), `${id}-auth`);
                await input.fill('Users');
                await input.fill('');
                assert.equal(await panel.isVisible(), true, 'Clearing preserves a manually expanded group');
                assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
            } else {
                await toggle.hover();
                assert.equal(await panel.isVisible(), true, 'Flyouts resume after clearing');
            }
            assert.deepEqual(errors, []);
            await page.close();
            console.log(`${id}: filtering, groups, no results, Escape, reset, and collapse state passed`);
        }
    } finally {
        await browser.close();
    }
})().catch(error => { console.error(error); process.exitCode = 1; });
