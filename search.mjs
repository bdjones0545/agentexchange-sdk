import { catalog, search } from './agentexchange.ts';

const offers = search(await catalog(), process.argv.slice(2).join(' '), { budget: 50000 });
for (const offer of offers.slice(0, 5)) {
  const link = new URL(offer.url);
  link.searchParams.set('utm_source', 'github');
  link.searchParams.set('utm_medium', 'sdk');
  link.searchParams.set('utm_campaign', 'ax-10');
  console.log(JSON.stringify([offer.name, offer.price.totalCents, link.href]));
}
