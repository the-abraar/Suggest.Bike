// QA must never reach the owner's Formspree inbox or GoatCounter numbers, whatever BASE is. Returns the form posts it caught.
export async function stubOutside(ctx) {
  const posts = [];
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
  await ctx.route('https://formspree.io/**', (r) => {
    if (r.request().method() === 'POST') posts.push(r.request().postDataJSON());
    return r.fulfill({ status: 200, headers: cors, json: { ok: true } });
  });
  await ctx.route('https://*.goatcounter.com/**', (r) => r.fulfill({ status: 200, headers: cors, body: '' }));
  return posts;
}
