const test=require('node:test');
const assert=require('node:assert/strict');
const {channels}=require('../docs/senegal.js');
test('référence les grandes chaînes sénégalaises et leurs accès officiels',()=>{
 const names=new Set(channels.map(c=>c.name));
 for(const name of ['RTS 1','RTS 2','2STV','TFM','Sen TV','Walf TV','iTV Sénégal','7TV','Leral TV','Seneweb TV'])assert.ok(names.has(name),name+' absent');
});
test('chaque chaîne sénégalaise possède un accès sécurisé et le pays SN',()=>{
 for(const channel of channels){assert.equal(channel.country,'SN');assert.match(channel.url,/^https:\/\//);assert.ok(channel.externalUrl);}
});
