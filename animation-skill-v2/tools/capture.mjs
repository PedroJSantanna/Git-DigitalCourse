// capture.mjs <page> <out-prefix> <t1,t2,...> [query]: full-size frames from one browser session
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
const [page, prefix, times, query = ''] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--force-color-profile=srgb'] });
const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
await p.goto(pathToFileURL(page).href + '?render=1' + query);
await p.waitForFunction(() => window.FILM && window.seek);
await p.evaluate(async () => { await window.ready; });
for (const t of times.split(',').map(Number)) {
  await p.evaluate((f) => window.seek(f), Math.round(t * 30));
  await p.screenshot({ path: `${prefix}_${t.toFixed(2)}.png` });
}
await b.close();
