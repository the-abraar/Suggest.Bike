// Interaction checks against the served static export (see README). Exit 1 on any FAIL.
import { chromium } from 'playwright';
import fs from 'fs';
import { stubOutside } from './stub.mjs';

const BASE = process.env.BASE || 'http://localhost:4173';
const OUT = 'shots/interact';
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
const br = await chromium.launch();
const ctx = await br.newContext({ viewport: { width: 375, height: 812 } });
const posts = await stubOutside(ctx);
const res = [];
const ok = (name, cond, info = '') => res.push(`${cond ? 'PASS' : 'FAIL'} ${name}${cond ? '' : ' ' + info}`);
const errs = [];
const newPage = async (c = ctx) => {
  const pg = await c.newPage();
  await pg.addInitScript(() => document.addEventListener('securitypolicyviolation', (e) => console.error(`CSP ${e.violatedDirective} blocked ${e.blockedURI}`)));
  pg.on('pageerror', (e) => errs.push(e.message));
  pg.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  return pg;
};
const cont = (pg) => pg.getByRole('button', { name: /^(Continue|Show my matches)/ }).click();
const mainText = (pg) => pg.locator('main').innerText();

// Budget step: total (default) or EMI with `cash` now over 24 months (a loan needs 30% down); `budget` drives the slider by keyboard.
async function budgetStep(pg, { emi = false, cash = '60000', budget } = {}) {
  await pg.goto(BASE + '/match/', { waitUntil: 'networkidle' });
  if (emi) {
    await pg.getByRole('button', { name: 'Monthly (EMI)' }).click();
    await pg.getByLabel('Cash available now').fill(cash);
    await pg.getByRole('button', { name: '24', exact: true }).click();
  } else if (budget) {
    const slider = pg.getByRole('slider', { name: 'Budget' });
    await slider.focus();
    await pg.keyboard.press('Home'); // slider minimum, ৳30,000
    for (let v = 30000; v < budget; v += 5000) await pg.keyboard.press('ArrowRight');
  } else {
    await pg.getByRole('button', { name: /2\.5/ }).first().click();
  }
  await cont(pg);
}
async function restOfQuiz(pg) {
  await pg.getByRole('button', { name: /Daily commute/ }).click(); // auto-advances
  await pg.waitForTimeout(400);
  const where = pg.getByRole('button', { name: /Dhaka/i });
  if (await where.count()) {
    await where.first().click();
    await pg.waitForTimeout(400);
  }
  await cont(pg); // kinds: all three are selected by default
  await cont(pg); // rider
  await pg.getByRole('button', { name: /Sometimes/ }).click();
  await pg.waitForTimeout(400);
  await pg.getByRole('button', { name: 'Fuel economy' }).click();
  await cont(pg);
  await pg.waitForSelector('text=/Your matches|Nothing fits/');
  await pg.waitForTimeout(600);
}

// 1. Quiz, full price
let pg = await newPage();
await budgetStep(pg);
await restOfQuiz(pg);
let t = await mainText(pg);
ok('quiz total: on-road', /On-road/i.test(t));
ok('quiz total: band', /\b(Great|Good|Possible)\b/.test(t));
ok('quiz total: stretch', /A stretch/.test(t), pg.url());
await pg.screenshot({ path: `${OUT}/match_total_t1.png` });

// 2. Quiz, EMI
pg = await newPage();
await budgetStep(pg, { emi: true });
await restOfQuiz(pg);
t = await mainText(pg);
ok('quiz EMI: summary has /mo × 24', /\/mo × 24/.test(t), pg.url());
ok('quiz EMI: down and tenure in url', /d=60000/.test(pg.url()) && /t=24/.test(pg.url()), pg.url());
ok('quiz EMI: on-road + band', /On-road/i.test(t) && /\b(Great|Good|Possible)\b/.test(t));
ok('quiz EMI: stretch', /A stretch/.test(t));
await pg.screenshot({ path: `${OUT}/match_emi_t1.png` });

// 2b. EMI with ৳0 cash: says the least cash needed and shows what it buys (critique 15 Oct N5)
pg = await newPage();
await budgetStep(pg, { emi: true, cash: '0' });
await restOfQuiz(pg);
t = await mainText(pg);
ok('quiz EMI ৳0 cash: names the least cash and shows matches', /You need at least ৳[\d,]+ cash now/.test(t) && /Best match/.test(t), t.slice(0, 300));

// 3. ৳40,000 via the slider: empty state with the 3 cheapest
pg = await newPage();
await budgetStep(pg, { budget: 40000 });
await restOfQuiz(pg);
t = await mainText(pg);
const rows = await pg.locator('.card.mt-10 a[href*="/bikes/"]').evaluateAll((as) => [...new Set(as.map((a) => a.getAttribute('href')))]);
ok('budget 40k (slider): url b=40000', /b=40000/.test(pg.url()), pg.url());
ok('budget 40k: empty state', /Nothing fits/.test(t));
ok('budget 40k: 3 cheapest', rows.length === 3, rows.join(' '));
await pg.screenshot({ path: `${OUT}/match_empty_t1.png` });

// 4. Language toggle keeps query and hash, both ways
pg = await newPage();
await pg.goto(BASE + '/bikes/bajaj-ct100/?x=1#specs', { waitUntil: 'networkidle' });
await pg.getByRole('button', { name: 'বাংলায় দেখুন' }).or(pg.getByRole('link', { name: 'বাংলায় দেখুন' })).first().click();
await pg.waitForURL(/\/bn\//, { timeout: 5000 }).catch(() => {});
ok('lang toggle → /bn/ keeps query+hash', /\/bn\/bikes\/bajaj-ct100\/\?x=1#specs$/.test(pg.url()), pg.url());
ok('lang toggle: html lang=bn', (await pg.evaluate(() => document.documentElement.lang)) === 'bn');
await pg.getByRole('button', { name: 'Switch to English' }).or(pg.getByRole('link', { name: 'Switch to English' })).first().click();
await pg.waitForURL((u) => !/\/bn\//.test(u.pathname), { timeout: 5000 }).catch(() => {});
ok('lang toggle back → EN', /\/bikes\/bajaj-ct100\/\?x=1#specs$/.test(pg.url()) && !/\/bn\//.test(pg.url()), pg.url());

// 4b. Quiz history: Back, Forward, reload, language switch and "Start over" keep the step and the answers
for (const w of [320, 360]) for (const lang of ['en', 'bn']) {
  const c = await br.newContext({ viewport: { width: w, height: 700 } });
  await stubOutside(c);
  const p = await newPage(c);
  const L = lang === 'en'
    ? { path: '/match/', q: 'Question', n: '1234567', budget: /1\.8/, cont: 'Continue', use: /weekend highway/, daily: /^Every day/, back: 'Back', other: 'বাংলায় দেখুন', otherQ: 'প্রশ্ন', otherN: '১২৩৪৫৬৭' }
    : { path: '/bn/match/', q: 'প্রশ্ন', n: '১২৩৪৫৬৭', budget: /১\.৮|1\.8/, cont: 'পরবর্তী', use: /ছুটির দিনে হাইওয়ে/, daily: /^প্রতিদিন/, back: 'পেছনে', other: 'Switch to English', otherQ: 'Question', otherN: '1234567' };
  const tag = `quiz history ${lang} ${w}:`;
  const at = (i, q = L.q, n = L.n) => p.locator('main').getByText(new RegExp(`^${q} ${n[i]} / [${n}]$`)).waitFor({ timeout: 5000 }).then(() => true, () => false);
  const atAny = async (i) => (await Promise.all([at(i), at(i, L.otherQ, L.otherN)])).some(Boolean);
  const pressed = (name) => p.locator('main').getByRole('button', { name }).first().getAttribute('aria-pressed');
  const next = () => p.getByRole('button', { name: L.cont }).click();
  await p.goto(BASE + L.path, { waitUntil: 'networkidle' });
  ok(`${tag} an untouched quiz keeps a clean URL`, new URL(p.url()).search === '', p.url());
  await p.locator('main').getByRole('button', { name: L.budget }).first().click();
  await next();
  ok(`${tag} question 2`, await at(1));
  await p.locator('main').getByRole('button', { name: L.use }).click(); // advances by itself
  await p.waitForTimeout(500);
  const third = p.url();
  await p.goBack();
  ok(`${tag} browser Back returns to question 2 with its answer`, (await at(1)) && (await pressed(L.use)) === 'true', p.url());
  await p.goBack();
  ok(`${tag} Back again: question 1 with the budget`, (await at(0)) && (await pressed(L.budget)) === 'true', p.url());
  await p.goForward();
  await p.goForward();
  await p.waitForTimeout(300);
  ok(`${tag} Forward returns to where it was`, p.url() === third && /b=180000/.test(third) && /u=mixed/.test(third), `${p.url()} vs ${third}`);
  while (!(await p.locator('main').getByRole('button', { name: L.daily }).count())) { await next(); await p.waitForTimeout(250); }
  await p.locator('main').getByRole('button', { name: L.daily }).click();
  await p.waitForTimeout(500);
  const depth = await p.evaluate(() => history.length);
  await p.getByRole('button', { name: L.back, exact: true }).click();
  await p.waitForTimeout(300);
  ok(`${tag} the page's own Back goes back in history`, (await pressed(L.daily)) === 'true' && (await p.evaluate(() => history.length)) === depth);
  await p.reload({ waitUntil: 'networkidle' });
  ok(`${tag} reload keeps the question and answers`, (await pressed(L.daily)) === 'true' && /b=180000/.test(p.url()), p.url());
  const s = new URL(p.url()).searchParams.get('s');
  await p.getByRole('button', { name: L.other }).click();
  await p.waitForTimeout(800);
  ok(`${tag} language switch keeps the question and answers`, (await at(Number(s), L.otherQ, L.otherN)) && /b=180000.*u=mixed.*p=daily/.test(p.url()), p.url());
  // Back may show either language from here on: /match/ follows the stored preference, /bn/match/ is always Bangla.
  await p.goBack();
  await p.waitForTimeout(800);
  ok(`${tag} Back after the switch keeps them too`, (await atAny(Number(s))) && /b=180000.*u=mixed.*p=daily/.test(p.url()), p.url());
  await p.locator('main button.btn-primary').click(); // last question
  await p.waitForTimeout(250);
  await p.locator('main button.btn-primary').click();
  await p.waitForURL(/r=1/);
  await p.getByRole('button', { name: /Start over|আবার শুরু/ }).click();
  ok(`${tag} Start over: question 1, clean URL`, (await atAny(0)) && new URL(p.url()).search === '', p.url());
  await p.goBack();
  await p.waitForTimeout(300);
  ok(`${tag} Back after Start over brings the answers back`, /b=180000.*u=mixed.*p=daily/.test(p.url()), p.url());
  await p.locator('main button.btn-primary').click();
  await p.waitForURL(/r=1/);
  ok(`${tag} and they reach the results`, /b=180000.*u=mixed.*p=daily/.test(p.url()), p.url());
  await p.goto(BASE + p.url().replace(/^[^?]*/, L.path).replace('&r=1', ''), { waitUntil: 'networkidle' });
  ok(`${tag} an old link without a step still opens the kinds question`, /^(What kind of bike do you want\?|কেমন বাইক চান\?)$/.test(await p.locator('main h1').innerText()));
  const menu = await p.getByRole('banner').getByRole('button').last().boundingBox();
  ok(`${tag} menu button is on screen`, menu.x + menu.width <= w, JSON.stringify(menu));
  await p.screenshot({ path: `${OUT}/quiz_history_${lang}_${w}.png` });
  await c.close();
}

// 4c. Leaving the quiz with Back on a slow connection: the quiz is still mounted while the home page loads and must not write its answers into that URL
{
  const c = await br.newContext({ viewport: { width: 360, height: 740 } });
  await stubOutside(c);
  const p = await newPage(c);
  await p.goto(BASE + '/', { waitUntil: 'networkidle' });
  await p.locator('a[href^="/match/?"]').first().click();
  await p.waitForURL(/\/match\//);
  await p.waitForTimeout(500);
  await p.reload({ waitUntil: 'networkidle' });
  await c.route(/\.txt(\?|$)/, async (r) => { await new Promise((d) => setTimeout(d, 1000)); await r.continue().catch(() => {}); });
  await p.goBack();
  await p.waitForTimeout(2500);
  ok('leaving the quiz with Back on a slow connection keeps the home URL clean', new URL(p.url()).pathname === '/' && new URL(p.url()).search === '', p.url());
  await c.close();
}

// 5. Owner report: validation, then the post to the form service (stubbed)
pg = await newPage();
await pg.goto(BASE + '/bikes/bajaj-ct100/', { waitUntil: 'networkidle' });
await pg.locator('summary', { hasText: 'Report my on-road price' }).click();
let form = pg.locator('details form');
await form.getByLabel('Real mileage (km/l)').fill('900');
await form.getByRole('button', { name: 'Send' }).click();
const alert = await form.getByRole('alert').innerText().catch(() => '');
ok('report: rejects mileage 900', /Mileage should be between/.test(alert), alert.replace(/\n/g, ' / '));
await form.getByLabel('Real mileage (km/l)').fill('45');
await form.getByLabel('On-road price you paid (৳)').fill('150000');
await form.getByRole('button', { name: 'Send' }).click();
const thanks = await pg.getByText('Thanks, received.').waitFor({ timeout: 5000 }).then(() => true, () => false);
ok('report: posts once to the form service and says thanks', thanks && posts.length === 1 && posts[0].kind === 'owner' && posts[0].bike === 'bajaj-ct100' && posts[0].kmpl === '45', `thanks=${thanks} posts=${JSON.stringify(posts)}`);

// 6. Price history block on a bike page
t = await mainText(pg);
ok('bike page: price history block', /Price history:\s*(unchanged since|৳[\d,]+ since)/.test(t), (t.match(/Price history[^\n]*/) || [''])[0]);
ok('bike page: links to /changes/', (await pg.locator('main a[href="/changes/"]').count()) > 0);

// 7. EV owner form has no km/l field
pg = await newPage();
await pg.goto(BASE + '/bikes/walton-takyon-fusion-25td/', { waitUntil: 'networkidle' });
await pg.locator('summary', { hasText: 'Report my on-road price' }).click();
form = pg.locator('details form');
ok('EV report: no km/l field', (await form.getByLabel(/km\/l/).count()) === 0 && (await form.getByLabel('On-road price you paid (৳)').count()) === 1);

// 8. /changes lists entries, each linking to a bike page
pg = await newPage();
await pg.goto(BASE + '/changes/', { waitUntil: 'networkidle' });
const kinds = await pg.locator('main li, main tr').filter({ hasText: /^(Added|Price up|Price down|Removed)/ }).count();
const bikeLinks = await pg.locator('main a[href^="/bikes/"]').count();
ok('/changes: lists entries with bike links', kinds >= 5 && bikeLinks >= 5, `entries ${kinds}, links ${bikeLinks}`);

// 9. Dealers in the header nav (desktop, mobile menu, Bangla twin); Method lives in the footer since 2026-10-13.
const wide = await br.newContext({ viewport: { width: 1280, height: 800 } });
await stubOutside(wide);
pg = await newPage(wide);
await pg.goto(BASE + '/', { waitUntil: 'networkidle' });
let navEl = pg.getByRole('navigation', { name: 'Primary' });
const footerHas = async (href) => (await pg.locator(`footer a[href="${href}"]`).count()) > 0;
ok('header 1280: Dealers; footer: Method', (await navEl.locator('a[href="/dealers/"]').count()) === 1 && (await footerHas('/method/')));
await navEl.locator('a[href="/dealers/"]').click();
await pg.waitForURL(/\/dealers\/$/, { timeout: 5000 }).catch(() => {});
ok('header: Dealers navigates', /\/dealers\/$/.test(pg.url()), pg.url());
await pg.goto(BASE + '/bn/', { waitUntil: 'networkidle' });
navEl = pg.getByRole('navigation', { name: 'Primary' });
ok('/bn/: Dealers + Method links stay in /bn/', (await navEl.locator('a[href="/bn/dealers/"]').count()) === 1 && (await footerHas('/bn/method/')));
await wide.close();
pg = await newPage();
await pg.goto(BASE + '/', { waitUntil: 'networkidle' });
await pg.getByRole('button', { name: 'Menu' }).click();
ok('header 375 menu: Dealers', (await pg.locator('a[href="/dealers/"]:visible').count()) > 0);

// 9. Language memory is set only by the toggle, never by visiting /bn/ (critique B10)
{
  const c = await br.newContext({ viewport: { width: 375, height: 812 } });
  await stubOutside(c);
  const p = await newPage(c);
  await p.goto(BASE + '/bn/bikes/', { waitUntil: 'networkidle' });
  await p.goto(BASE + '/bikes/', { waitUntil: 'networkidle' });
  ok('B10: /bn/ visit then English URL stays English', !/\/bn\//.test(p.url()) && (await p.evaluate(() => localStorage.getItem('sb-lang'))) === null, p.url());
  await c.close();
}

// 1b. Quiz kinds multi-select: EVs only gives only electric bikes, and the choice is in the share URL
{
  const p = await newPage();
  await budgetStep(p);
  await p.getByRole('button', { name: /Daily commute/ }).click();
  await p.waitForTimeout(400);
  const where = p.getByRole('button', { name: /Dhaka/i });
  if (await where.count()) { await where.first().click(); await p.waitForTimeout(400); }
  await p.getByRole('button', { name: /^Motorcycles/ }).click();
  await p.getByRole('button', { name: /^Scooters/ }).click();
  const ev = p.getByRole('button', { name: /^Electric \(EV\)/ });
  await ev.click(); // the last kind cannot be unselected
  ok('quiz kinds: the last kind stays selected', (await ev.getAttribute('aria-pressed')) === 'true');
  await cont(p);
  await cont(p);
  await p.getByRole('button', { name: /Sometimes/ }).click();
  await p.waitForTimeout(400);
  await cont(p);
  await p.waitForSelector('text=/Your matches|Nothing fits/');
  await p.waitForTimeout(600);
  const hrefs = await p.locator('main a[href^="/bikes/"]').evaluateAll((as) => [...new Set(as.map((a) => a.getAttribute('href')).filter((h) => /^\/bikes\/[a-z0-9-]+\/$/.test(h)))]);
  ok('quiz kinds: EV-only URL carries k=ev', /[?&]k=ev(&|$)/.test(p.url()), p.url());
  ok('quiz kinds: EV-only results are electric', hrefs.length > 0 && hrefs.every((h) => /^\/bikes\/(walton|revoo)-/.test(h)), hrefs.join(' '));
  // the kinds chip is in the DOM but hidden at 375: phones show only the budget chip, so the top bike fits the first screen
  ok('quiz kinds: chip says EVs', (await p.locator('main button', { hasText: /^EVsEdit$/ }).count()) === 1);
  await p.screenshot({ path: `${OUT}/match_ev_only_t1.png` });
  await p.close();
}

// 10. Compare tray: no 4th bike, de-dup, shared links keep the tray, stale ids, no buttons inside links (B6, B7, B12, B13),
// tray in sessionStorage (a new tab or an old localStorage pair starts empty), /compare/ with no bikes shows the tray in its URL
{
  const c = await br.newContext({ viewport: { width: 375, height: 812 } });
  await stubOutside(c);
  const p = await newPage(c);
  const tray = () => p.evaluate(() => JSON.parse(sessionStorage.getItem('sb-compare') || '[]'));
  await p.goto(BASE + '/bikes/', { waitUntil: 'networkidle' });
  ok('B13: no button inside a link on /bikes/', (await p.locator('a button').count()) === 0, String(await p.locator('a button').count()));
  const btns = p.locator('.card').getByRole('button', { name: /^Compare$/ });
  for (let i = 0; i < 3; i++) await btns.first().click();
  const three = await tray();
  ok('B6: 3 picks fill the tray', three.length === 3, JSON.stringify(three));
  ok('B6: other cards say "Compare full" and are disabled', (await p.locator('.card button:disabled', { hasText: 'Compare full' }).count()) > 0);
  // The tray mounts after the store updates, so wait for its live region instead of reading it at once.
  ok('B6: tray says it holds 3', await p.locator('[aria-live="polite"]', { hasText: 'Compare holds 3 bikes' }).waitFor({ timeout: 5000 }).then(() => true, () => false));
  await p.goto(BASE + '/compare/?bikes=bajaj-pulsar-n160,bajaj-pulsar-n160', { waitUntil: 'networkidle' });
  ok('B7: duplicate ids show one bike', !/N160 vs/.test(await p.locator('h1').innerText()), await p.locator('h1').innerText());
  ok('B7: a shared link leaves a full tray untouched', JSON.stringify(await tray()) === JSON.stringify(three), JSON.stringify(await tray()));
  await p.goto(BASE + '/compare/', { waitUntil: 'networkidle' });
  await p.waitForURL(/bikes=/, { timeout: 5000 }).catch(() => {});
  ok('URL-first: /compare/ with no bikes shows the tray and writes it into the URL', p.url().endsWith(`/compare/?bikes=${three.join(',')}`), p.url());
  const tab2 = await newPage(c);
  await tab2.goto(BASE + '/bikes/', { waitUntil: 'networkidle' });
  ok('sessionStorage: a new tab starts with no tray', (await tab2.getByRole('button', { name: 'Clear' }).count()) === 0);
  await tab2.evaluate(() => localStorage.setItem('sb-compare', JSON.stringify(['bajaj-pulsar-n160', 'honda-hornet-2-0'])));
  await tab2.reload({ waitUntil: 'networkidle' });
  ok('sessionStorage: an old localStorage pair is dropped, not shown', (await tab2.getByRole('button', { name: 'Clear' }).count()) === 0 && (await tab2.evaluate(() => localStorage.getItem('sb-compare'))) === null);
  await tab2.close();
  await p.evaluate(() => sessionStorage.setItem('sb-compare', JSON.stringify(['no-such-bike'])));
  await p.goto(BASE + '/bikes/', { waitUntil: 'networkidle' });
  ok('B12: a stale id shows no tray', (await p.getByRole('button', { name: 'Clear' }).count()) === 0);
  await p.locator('.card').getByRole('button', { name: /^Compare$/ }).first().click();
  await p.locator('[aria-disabled="true"]', { hasText: 'Compare' }).waitFor({ timeout: 5000 }).catch(() => {}); // the tray imports the bike index on first use
  ok('tray with 1 bike: Compare is not a focusable link', (await p.locator('a[href^="/compare/?bikes="]').count()) === 0 && (await p.locator('[aria-disabled="true"]', { hasText: 'Compare' }).count()) === 1);
  await p.evaluate(() => sessionStorage.removeItem('sb-compare'));
  await p.goto(BASE + '/compare/?bikes=bajaj-pulsar-n160,honda-hornet-2-0', { waitUntil: 'networkidle' });
  ok('B7: a shared link fills an empty tray', JSON.stringify(await tray()) === '["bajaj-pulsar-n160","honda-hornet-2-0"]', JSON.stringify(await tray()));
  await p.goto(BASE + '/', { waitUntil: 'networkidle' });
  ok('B13: no button inside a link on /', (await p.locator('a button').count()) === 0);
  await c.close();
}

// 11. /bikes/ pagination: 24 cards in the HTML, "Show more" adds 24 and writes ?page=, plain links reach every bike
{
  const p = await newPage();
  const cards = () => p.locator('main a[href^="/bikes/"]:not(details a)').evaluateAll((as) => new Set(as.map((a) => a.getAttribute('href'))).size);
  await p.goto(BASE + '/bikes/', { waitUntil: 'networkidle' });
  ok('/bikes/ shows 24 cards first', (await cards()) === 24, String(await cards()));
  ok('/bikes/ A-Z list links every bike', (await p.locator('details a[href^="/bikes/"]').count()) >= 100);
  await p.getByRole('link', { name: 'Show more bikes' }).click();
  ok('Show more: 48 cards and ?page=2', (await cards()) === 48 && p.url().endsWith('/bikes/?page=2'), `${await cards()} ${p.url()}`);
  await p.getByLabel('Filter by name').fill('pulsar');
  ok('a filter searches the whole catalogue and resets the page', (await cards()) >= 5 && !/page=/.test(p.url()), `${await cards()} ${p.url()}`);
  await p.close();
}

// 12. Home Quick pick flags an availability-unconfirmed bike (N4); a removed bike's old URL redirects, no 404
{
  const p = await newPage();
  await p.goto(BASE + '/', { waitUntil: 'networkidle' });
  // Find the scenario from the live rankings instead of hard-coding one (a fixed budget rots when data changes, issue #11).
  const qp = p.locator('.card', { has: p.locator('#qp-budget') });
  const flagged = qp.locator('a[href^="/bikes/"]').filter({ hasText: 'Availability unconfirmed' });
  let hit = '';
  scan: for (const scooter of [true, false]) {
    await qp.getByRole('button', { name: 'Scooter' }).click(); // on first (EVs), then off (motorcycles)
    for (const use of await qp.locator('button.chip:not([aria-pressed])').all()) {
      await use.click();
      await p.locator('#qp-budget').focus();
      await p.keyboard.press('Home');
      for (let i = 0; i <= 120; i++) { // ৳1–7 lakh in ৳5,000 steps
        if (i) await p.keyboard.press('ArrowRight');
        if (await flagged.count()) { hit = `${scooter ? 'scooter' : 'motorcycle'} / ${await use.innerText()} / ${await p.locator('#qp-budget').getAttribute('aria-valuetext')}`; break scan; }
      }
    }
  }
  ok('Quick pick: some use + budget badges an unconfirmed bike "Availability unconfirmed"', hit !== '', 'no scenario found');
  // Scooter on at the slider's minimum: nothing fits, new or used, so the text must not promise a used match
  await p.goto(BASE + '/', { waitUntil: 'networkidle' });
  await p.getByRole('button', { name: 'Scooter', exact: true }).click();
  await p.locator('#qp-budget').focus();
  await p.keyboard.press('Home');
  ok('Quick pick: empty budget opens the matcher with used bikes included', (await p.getByText('Nothing fits this budget.').count()) === 1 && /[?&]c=any(&|$)/.test(await p.locator('a[href^="/match/?"]').first().getAttribute('href')));
  if (hit) console.log(`INFO Quick pick unconfirmed scenario: ${hit}`);
  for (const path of ['/bikes/honda-cd70/', '/bn/bikes/honda-cd70/']) {
    await p.goto(BASE + path);
    await p.waitForURL(/\/bikes\/$/, { timeout: 5000 }).catch(() => {});
    ok(`${path} redirects to the bike list`, p.url().endsWith(path.replace('honda-cd70/', '')), p.url());
  }
  await p.close();
}

// 13. Spotlight comments: open (FORM_ENDPOINT is set), and an empty comment is refused without posting
{
  const p = await newPage();
  const before = posts.length;
  for (const [path, send] of [['/spotlight/hero-hf-deluxe-best-mileage/', 'Send'], ['/bn/spotlight/hero-hf-deluxe-best-mileage/', 'পাঠান']]) {
    await p.goto(BASE + path, { waitUntil: 'networkidle' });
    const emails = await p.locator('main input[type="email"]').count();
    await p.locator('main form').getByRole('button', { name: send }).click();
    const refused = await p.locator('main form [role="alert"]').waitFor({ timeout: 5000 }).then(() => true, () => false);
    ok(`${path}: comment form is open and refuses an empty comment`, emails === 1 && refused && posts.length === before, `emailInputs=${emails} refused=${refused} posts=${posts.length - before}`);
  }
  await p.close();
}

// 14. Home search list paints over Quick pick on a phone (the columns stack there)
{
  const p = await newPage();
  await p.goto(BASE + '/', { waitUntil: 'networkidle' });
  const box = p.locator('section input[role="combobox"]');
  await box.fill('pulsar');
  await p.locator('section [role="option"]').first().waitFor();
  await box.evaluate((e) => e.scrollIntoView({ block: 'start', behavior: 'instant' })); // html has scroll-behavior: smooth
  const [onTop, all] = await p.evaluate(() => {
    const lb = document.querySelector('section [role="listbox"]');
    const shown = [...lb.querySelectorAll('[role="option"]')].filter((o) => o.getBoundingClientRect().bottom <= innerHeight);
    const hit = shown.filter((o) => {
      const r = o.getBoundingClientRect();
      return lb.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2));
    });
    return [hit.length, shown.length];
  });
  ok('home search: every on-screen result is on top of Quick pick', all > 1 && onTop === all, `${onTop}/${all}`);
  await p.close();
}

// 15. Header search "best mileage" / "মাইলেজ" opens the bike list sorted by mileage (EN and BN)
{
  const p = await newPage();
  for (const [path, q, want] of [['/', 'best mileage', '/bikes/?sort=mileage'], ['/bn/', 'সবচেয়ে বেশি মাইলেজ', '/bn/bikes/?sort=mileage']]) {
    await p.goto(BASE + path, { waitUntil: 'networkidle' });
    const box = p.locator('section input[role="combobox"]');
    await box.fill(q);
    await p.locator('section [role="option"]').first().waitFor();
    await box.press('Enter');
    await p.waitForURL((u) => u.pathname.endsWith('/bikes/'));
    // the URL changes before /bikes/ hydrates its filters from it
    await p.waitForFunction(() => document.querySelector('main select')?.value === 'mileage', null, { timeout: 5000 }).catch(() => {});
    const sort = await p.locator('main select').inputValue();
    const url = new URL(p.url());
    ok(`${path} search "${q}": bike list sorted by mileage`, url.pathname + url.search === want && sort === 'mileage', `${p.url()} sort=${sort}`);
  }
  await p.close();
}

// 16. /bn/ 404: the English-built 404.html hydrates without a React error, then shows Bangla
{
  // Own page: the 404 status itself logs a console error, so only uncaught page errors count here.
  const p = await ctx.newPage();
  const pageErrors = [];
  p.on('pageerror', (e) => pageErrors.push(e.message));
  await p.goto(BASE + '/bn/nope/', { waitUntil: 'networkidle' });
  const h1 = await p.locator('main h1').innerText();
  ok('/bn/nope/: 404 hydrates with no page error and shows Bangla', pageErrors.length === 0 && h1 === 'এই রাস্তা কোথাও যায় না।', `h1=${h1} errors=${pageErrors.join(' | ')}`);
  await p.close();
}

const pageErrs = [...new Set(errs)];
ok('no page/console errors', pageErrs.length === 0, pageErrs.join(' | '));
await br.close();
console.log(res.join('\n'));
const fails = res.filter((r) => r.startsWith('FAIL')).length;
console.log(`${res.length - fails}/${res.length} pass`);
process.exit(fails ? 1 : 0);
