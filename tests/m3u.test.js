const test = require('node:test');
const assert = require('node:assert');
const { parse, freeOnly } = require('../docs/m3u.js');

const sample = `#EXTM3U
#EXTINF:-1 tvg-logo="https://x/l.png" group-title="France",Une, deux Ⓖ
#EXTVLCOPT:network-caching=1000
https://x/a.m3u8
#EXTINF:-1 group-title="A, B",Web Ⓨ
https://www.youtube.com/watch?v=1
#EXTINF:-1,Canal+ Sport
https://x/b.m3u8
#EXTINF:-1,Dangereux
javascript:alert(1)
`;

test('analyse les noms, groupes et types', () => {
  const l = parse(sample);
  assert.strictEqual(l.length, 3);
  assert.deepStrictEqual([l[0].name, l[0].geo, l[0].group], ['Une, deux', true, 'France']);
  assert.deepStrictEqual([l[1].group, l[1].kind], ['A, B', 'web']);
});

test('écarte les bouquets payants', () => {
  assert.deepStrictEqual(freeOnly(parse(sample)).map(c => c.name), ['Une, deux', 'Web']);
});

test('fusionne sans doublon', () => {
  const { merge } = require('../docs/m3u.js');
  const l = parse(sample);
  assert.strictEqual(merge(l, l).length, l.length);
});

test('la sélection locale est lisible sur une page https', () => {
  const l = parse(require('fs').readFileSync(__dirname + '/../docs/selection.m3u', 'utf8'));
  assert.ok(l.some(c => c.group === 'Sénégal') && l.some(c => c.group === 'France'));
  assert.ok(l.every(c => c.url.startsWith('https:')));
});
