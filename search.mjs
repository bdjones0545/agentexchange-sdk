#!/usr/bin/env node
import { parseArgs } from 'node:util';
import { catalog, search } from 'agentexchange-catalog';

async function main() {
  const { values, positionals } = parseArgs({
    options: {
      budget: { type: 'string', default: '50000' },
      samples: { type: 'boolean' },
      help: { type: 'boolean', short: 'h' },
    },
    allowPositionals: true,
  });
  if (values.help) {
    console.log('Usage: agentexchange-catalog [--budget CENTS] [--samples] [terms...]\nSearch up to five services. The default maximum buyer total is 50000 US cents.');
    return;
  }
  const budget = Number(values.budget);
  if (!/^\d+$/.test(values.budget) || !Number.isSafeInteger(budget)) {
    throw new Error('Pass a nonnegative integer budget in US cents');
  }
  const offers = search(await catalog(), positionals.join(' '), {budget, samplesOnly: values.samples});
  if (!offers.length) console.error('No matching offers. Try fewer words or a larger budget.');
  for (const offer of offers.slice(0, 5)) {
    const link = new URL(offer.url);
    link.searchParams.set('utm_source', 'github');
    link.searchParams.set('utm_medium', 'sdk');
    link.searchParams.set('utm_campaign', 'ax-10');
    console.log(JSON.stringify([offer.name, offer.price.totalCents, link.href]));
  }
}

main().catch(error => {
  console.error('Catalog error:', error.message);
  process.exitCode = 1;
});
