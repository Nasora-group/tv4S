const test=require('node:test');
const assert=require('node:assert/strict');
const {parseIndex,label}=require('../docs/health.js');
test('lit les états depuis les colonnes déclarées par l’index',()=>{
 const index={fields:['id','name','score','online','streams','quality'],channels:[
  ['News.fr','News',94,1,2,'1080p'],
  ['Local.sn','Local',18,0,1,''],
  ['New.uk','New',0,0,0,'']
 ]};
 const map=parseIndex(index);
 assert.equal(map.get('News.fr').status,'online');
 assert.equal(map.get('Local.sn').status,'unconfirmed');
 assert.equal(map.get('New.uk').status,'unchecked');
 assert.equal(map.get('News.fr').quality,'1080p');
});
test('ne déclare pas en panne une chaîne non vérifiée',()=>{
 const map=parseIndex({fields:['id','online'],channels:[['A.fr',0]]});
 assert.equal(map.get('A.fr').status,'unchecked');
 assert.equal(label('unchecked'),'Non vérifiée');
});
test('refuse un index invalide',()=>assert.equal(parseIndex({}).size,0));
