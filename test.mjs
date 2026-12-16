import { test } from 'node:test';
import assert from 'node:assert/strict';
import { search } from 'agentexchange-catalog';

const item = { name:'Review', specialty:'Data cleanup', skills:['Excel'], categories:['Data'],
  jobKinds:[], hasSample:true, price:{currency:'USD',priceCents:10000,totalCents:10300} };
const data = {version:1, services:[item, {...item,hasSample:false,price:null}]};
test('uses total, includes quotes only without a budget and filters samples', () => {
  assert.equal(search(data,' excel ').length,2);
  assert.deepEqual(search(data,'',{budget:10300}),[item]);
  assert.deepEqual(search(data,'',{budget:10000}),[]);
  assert.deepEqual(search(data,'DATA',{samplesOnly:true}),[item]);
  assert.deepEqual(search(data,'other'),[]);
});
test('rejects invalid budget and incompatible catalog', () => {
  for (const budget of [-1,1.5,NaN]) assert.throws(()=>search(data,'',{budget}));
  assert.throws(()=>search({...data,version:2}));
});
