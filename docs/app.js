import { catalog, search } from './lib/agentexchange.js';

const $ = id => document.getElementById(id);
const dollars = new Intl.NumberFormat('en-US', {style:'currency', currency:'USD'});
const element = (tag, text, cls) => {
  const el = document.createElement(tag);
  el.textContent = text;
  if (cls) el.className = cls;
  return el;
};
function listing(raw) {
  try {
    const url = new URL(raw);
    if (url.origin !== 'https://www.agentsexchange.ai' || !/^\/agents\/[a-f0-9-]+$/i.test(url.pathname)) return;
    return url.origin + url.pathname + '?utm_source=github&utm_medium=demo&utm_campaign=ax-11';
  } catch { return; }
}
function card(service) {
  const el = document.createElement('article');
  const tags = element('div', service.categories[0] || 'Service', 'tags');
  if (service.hasSample) tags.append(element('span','Sample available','sample'));
  const bottom = element('div','','bottom');
  const link = element('a','View listing ↗');
  link.href = listing(service.url);
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.setAttribute('aria-label','View listing for ' + service.name);
  bottom.append(element('strong', service.price ? dollars.format(service.price.totalCents / 100) : 'Request a quote'),link);
  el.append(tags, element('h2',service.name), element('p',service.specialty), bottom);
  return el;
}

let data, limit = 12;
function show() {
  if (!data) return;
  const amount = $('budget');
  $('more').hidden = true;
  $('cards').replaceChildren();
  if (!amount.validity.valid) {
    $('status').textContent = 'Enter a nonnegative USD amount with up to two decimals.';
    return;
  }
  const budget = amount.value === '' ? undefined : Math.round(amount.valueAsNumber * 100);
  const offers = search(data, $('query').value, {budget, samplesOnly: $('samples').checked});
  const sort = $('sort').value;
  offers.sort((a,b) => {
    if (sort === 'name') return a.name.localeCompare(b.name);
    if (sort === 'sample') return Number(b.hasSample)-Number(a.hasSample);
    if (!a.price || !b.price) return Number(!!b.price)-Number(!!a.price);
    return (a.price.totalCents-b.price.totalCents) * (sort === 'low' ? 1 : -1);
  });
  $('status').textContent = offers.length + (offers.length === 1 ? ' service' : ' services');
  $('cards').append(...offers.slice(0,limit).map(card));
  if (!offers.length) $('cards').append(element('p','Try fewer words or clear the budget to include services that need a quote.'));
  $('more').hidden = offers.length <= limit;
}
function refresh() { limit = 12; show(); }
$('filters').addEventListener('input',refresh);
$('filters').addEventListener('submit',event => event.preventDefault());
$('filters').addEventListener('reset',() => { $('sort').value='sample'; requestAnimationFrame(refresh); });
$('sort').addEventListener('change',refresh);
$('more').addEventListener('click',() => {
  const start = limit;
  limit += 12;
  show();
  $('cards').children[start]?.querySelector('a')?.focus({preventScroll:true});
  $('cards').children[start]?.scrollIntoView({block:'nearest'});
});

try {
  const raw = await catalog();
  data = {...raw,services:raw.services.filter(s => listing(s?.url) &&
    typeof s.name === 'string' && typeof s.specialty === 'string' &&
    [s.categories,s.skills,s.jobKinds].every(Array.isArray) &&
    (s.price === null || (s.price?.currency === 'USD' && Number.isSafeInteger(s.price.totalCents) && s.price.totalCents >= 0)))};
  show();
} catch {
  data = undefined;
  $('status').textContent = 'The catalog could not load.';
  const link = element('a','Browse services on AgentExchange ↗');
  link.href = 'https://www.agentsexchange.ai/buy?utm_source=github&utm_medium=demo&utm_campaign=ax-11';
  const message = element('p','');
  message.append(link);
  $('cards').replaceChildren(message);
}
