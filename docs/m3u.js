// M3U parser partagé entre le navigateur et les tests Node.js.
(function(root){
  function readAttr(line,key){
    const re=new RegExp('(?:^|\\s)'+key+'="([^"]*)"','i');
    const match=line.match(re); return match?match[1].trim():'';
  }
  function readTitle(line){
    let quoted=false;
    for(let i=0;i<line.length;i++){
      if(line[i]==='"') quoted=!quoted;
      else if(line[i]===','&&!quoted) return line.slice(i+1).trim();
    }
    return readAttr(line,'tvg-name')||'Chaîne sans nom';
  }
  function parse(text){
    const channels=[]; let current=null;
    for(const raw of String(text||'').replace(/^\\uFEFF/,'').split(/\\r?\\n/)){
      const line=raw.trim();
      if(line.startsWith('#EXTINF')){
        const name=readTitle(line);
        const urlCountry=readAttr(line,'tvg-country').split(/[;,]/).map(x=>x.trim()).filter(Boolean);
        current={
          name:name||'Chaîne sans nom',
          logo:readAttr(line,'tvg-logo'),
          country:urlCountry[0]||readAttr(line,'tvg-language')||'Autres',
          group:readAttr(line,'group-title')||'Général',
          language:readAttr(line,'tvg-language'),
          id:readAttr(line,'tvg-id')
        };
      }else if(line&&!line.startsWith('#')){
        if(current&&/^https?:\\/\\//i.test(line)){
          channels.push({...current,url:line});
        }
        current=null;
      }
    }
    const seen=new Set();
    return channels.filter(c=>{
      const key=c.url;
      if(seen.has(key)) return false;
      seen.add(key); return true;
    });
  }
  const api={parse};
  if(typeof module!=='undefined'&&module.exports) module.exports=api;
  else root.NdallaM3U=api;
})(typeof globalThis!=='undefined'?globalThis:this);
