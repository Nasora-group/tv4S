const test=require('node:test');
const assert=require('node:assert/strict');
const {parse}=require('../docs/m3u.js');
const sample=[
  '#EXTM3U',
  '#EXTINF:-1 tvg-id="news.fr" tvg-country="FR" tvg-logo="https://example.com/logo.png" group-title="News",Info, Direct',
  'https://example.com/live/index.m3u8',
  '#EXTINF:-1 tvg-country="SN" group-title="General",Sunu TV',
  'https://example.com/sunu.m3u8',
  '#EXTINF:-1 group-title="News",Doublon',
  'https://example.com/live/index.m3u8',
  '#EXTINF:-1,URL non sécurisée',
  'javascript:alert(1)'
].join('\n');
test('lit les chaînes, attributs et titres avec virgule',()=>{
 const list=parse(sample);
 assert.equal(list.length,2);
 assert.equal(list[0].name,'Info, Direct');
 assert.equal(list[0].country,'FR');
 assert.equal(list[0].group,'News');
 assert.equal(list[1].country,'SN');
});
test('ignore les lignes sans URL http(s) et supprime les doublons',()=>{
 const list=parse(sample);
 assert.ok(list.every(c=>/^https?:\/\//.test(c.url)));
 assert.equal(new Set(list.map(c=>c.url)).size,list.length);
});
test('accepte une playlist vide sans planter',()=>assert.deepEqual(parse('#EXTM3U'),[]));
