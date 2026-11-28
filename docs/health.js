// Health metadata adapter for the public IPTV Nexus index.
(function(root){
  function parseIndex(document){
    if(!document||!Array.isArray(document.fields)||!Array.isArray(document.channels))return new Map();
    const fields=document.fields, at=name=>fields.indexOf(name), result=new Map();
    const idAt=at('id'), scoreAt=at('score'), onlineAt=at('online'), streamsAt=at('streams'), qualityAt=at('quality'), availabilityAt=at('availability');
    if(idAt<0||onlineAt<0)return result;
    for(const row of document.channels){
      if(!Array.isArray(row)||!row[idAt])continue;
      const online=row[onlineAt]===true||row[onlineAt]===1||row[onlineAt]==='1';
      const score=scoreAt<0?0:Number(row[scoreAt])||0;
      const availability=availabilityAt<0?'':String(row[availabilityAt]||'');
      const status=online?'online':(['offline','regional','unchecked','none'].includes(availability)?availability:score>0?'unconfirmed':'unchecked');
      result.set(String(row[idAt]),{
        online,score,availability,
        streams:streamsAt<0?0:Number(row[streamsAt])||0,
        quality:qualityAt<0?'':String(row[qualityAt]||''),status
      });
    }
    return result;
  }
  function label(status){
    return ({online:'Fonctionnelle',offline:'Indisponible',regional:'Régionale',none:'Aucun flux',unconfirmed:'À vérifier',unchecked:'Non vérifiée',unknown:'État inconnu'})[status]||'État inconnu';
  }
  const api={parseIndex,label};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else root.NdallaHealth=api;
})(typeof globalThis!=='undefined'?globalThis:this);
