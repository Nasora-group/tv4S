(() => {
  'use strict';
  const PLAYLIST='https://iptv-org.github.io/iptv/index.m3u';
  const HEALTH_INDEX='https://dearbulut.github.io/iptv/api/v1/search.json';
  const HEALTH_API='https://dearbulut.github.io/iptv/api/v1/channels/';
  const PAGE_SIZE=36;
  const $=id=>document.getElementById(id), video=$('video');
  const state={all:[],visible:PAGE_SIZE,active:'all',selected:null,hls:null,installPrompt:null,health:new Map(),healthLoaded:false,sources:[],sourceIndex:0,retrying:false,fallbackPromise:null};
  const favorites=new Set(readStore('favorites',[]));
  function readStore(key,fallback){try{return JSON.parse(localStorage.getItem('ndalla.'+key))??fallback}catch{return fallback}}
  function saveStore(key,value){try{localStorage.setItem('ndalla.'+key,JSON.stringify(value))}catch{}}
  const safeLogo=url=>/^https:\/\//i.test(url||'');
  const countryNames=new Intl.DisplayNames(['fr'],{type:'region'});
  const labelCountry=c=>{const code=(c.country||'').toUpperCase();if(!code||code==='AUTRES')return 'Autres';return /^[A-Z]{2}$/.test(code)?(countryNames.of(code)||code):c.country};
  const unique=arr=>[...new Set(arr.filter(Boolean))].sort((a,b)=>a.localeCompare(b,'fr'));
  const languagesOf=c=>(c.language||'').split(/[;,|]/).map(x=>x.trim()).filter(Boolean);
  function healthOf(c){if(c.youtubeChannelId||c.externalUrl)return {status:'unconfirmed',online:false,score:0};return c.id?state.health.get(c.id)||{status:'unknown',online:false,score:0}: {status:'unknown',online:false,score:0}}
  function filtered(){
    const q=$('search').value.trim().toLocaleLowerCase('fr'), country=$('countryFilter').value, language=$('languageFilter').value, category=$('categoryFilter').value, availability=$('availabilityFilter').value;
    return state.all.filter(c=>{
      const health=healthOf(c);
      return (!q||[c.name,c.country,c.group,c.language].join(' ').toLocaleLowerCase('fr').includes(q))&&(!country||labelCountry(c)===country)&&(!language||languagesOf(c).includes(language))&&(!category||c.group===category)&&(!availability||health.status===availability)&&(state.active!=='favorites'||favorites.has(c.url))&&(state.active!=='senegal'||c.country==='SN');
    });
  }
  function setupFilters(){
    $('countryFilter').replaceChildren(new Option('Tous les pays',''),...unique(state.all.map(labelCountry)).map(x=>new Option(x,x)));
    $('languageFilter').replaceChildren(new Option('Toutes les langues',''),...unique(state.all.flatMap(languagesOf)).map(x=>new Option(x,x)));
    $('categoryFilter').replaceChildren(new Option('Toutes les catégories',''),...unique(state.all.map(c=>c.group)).map(x=>new Option(x,x)));
  }
  function initials(name){return(name||'TV').trim().split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase()}
  function channelCard(c){
    const card=document.createElement('article');card.className='channel-card'+(state.selected?.url===c.url?' selected':'');
    const play=document.createElement('button');play.className='channel-main';play.type='button';play.setAttribute('aria-label','Regarder '+c.name);
    const logo=document.createElement('span');logo.className='channel-logo';
    if(safeLogo(c.logo)){const img=document.createElement('img');img.src=c.logo;img.alt='';img.loading='lazy';img.referrerPolicy='no-referrer';img.onerror=()=>{logo.textContent=initials(c.name)};logo.append(img)}else logo.textContent=initials(c.name);
    const details=document.createElement('span');details.className='channel-details';
    const name=document.createElement('strong');name.textContent=c.name;
    const health=healthOf(c);
    const meta=document.createElement('small');meta.textContent=labelCountry(c)+' · '+c.group;
    details.append(name,meta);
    const status=document.createElement('span');status.className='health-badge health-'+health.status;status.textContent=NdallaHealth.label(health.status);status.title=health.score?'Score de disponibilité : '+health.score+'/100':'Aucun contrôle concluant';
    play.append(logo,details);
    const side=document.createElement('span');side.className='channel-side';side.append(status);
    const fav=document.createElement('button');fav.type='button';fav.className='favorite-btn';fav.textContent=favorites.has(c.url)?'♥':'♡';fav.setAttribute('aria-label',favorites.has(c.url)?'Retirer des favoris':'Ajouter aux favoris');fav.setAttribute('aria-pressed',String(favorites.has(c.url)));
    fav.addEventListener('click',()=>{favorites.has(c.url)?favorites.delete(c.url):favorites.add(c.url);saveStore('favorites',[...favorites]);render()});
    play.addEventListener('click',()=>playChannel(c));card.append(play,side,fav);return card;
  }
  function render(){
    const list=filtered();$('channelGrid').replaceChildren(...list.slice(0,state.visible).map(channelCard));
    const known=state.all.filter(c=>healthOf(c).status!=='unknown');
    const online=known.filter(c=>healthOf(c).status==='online').length;
    $('channelCount').textContent=list.length.toLocaleString('fr')+' chaîne'+(list.length>1?'s':'')+(state.healthLoaded?' · '+online.toLocaleString('fr')+' fonctionnelles':'');
    $('status').textContent=list.length?'': 'Aucune chaîne ne correspond à votre recherche.';
    $('loadMore').hidden=list.length<=state.visible;
  }
  function stopPlayer(){if(document.fullscreenElement)leavePlayerFullscreen();if(state.hls){state.hls.destroy();state.hls=null}video.onerror=null;video.pause();video.removeAttribute('src');video.load();video.hidden=false;video.parentElement.querySelectorAll('.official-player').forEach(frame=>frame.remove())}
  function showMessage(message){$('playerMessage').textContent=message}
  function startSource(index){
    if(index>=state.sources.length){showMessage('Ce flux ne fonctionne pas. Aucun autre flux vérifié n’est disponible pour cette chaîne.');state.retrying=false;return}
    state.sourceIndex=index;state.retrying=false;
    if(state.hls){state.hls.destroy();state.hls=null}
    video.onerror=()=>tryNextSource();
    const url=state.sources[index];
    showMessage(index===0?'Connexion au direct…':'Essai d’un autre flux vérifié…');
    const start=()=>video.play().then(()=>showMessage('')).catch(()=>showMessage('Appuyez sur lecture pour démarrer le direct.'));
    const failed=()=>tryNextSource();
    if(/\.m3u8(?:$|\?)/i.test(url)&&window.Hls&&Hls.isSupported()){
      state.hls=new Hls({enableWorker:true,lowLatencyMode:false});
      state.hls.on(Hls.Events.ERROR,(_,data)=>{if(data.fatal)failed()});
      state.hls.on(Hls.Events.MANIFEST_PARSED,start);state.hls.loadSource(url);state.hls.attachMedia(video);
    }else{
      video.src=url;
      video.addEventListener('loadedmetadata',start,{once:true});
      video.load();
    }
  }
  async function tryNextSource(){
    if(state.retrying)return;
    state.retrying=true;
    if(state.fallbackPromise)await state.fallbackPromise;
    const next=state.sourceIndex+1;
    if(next<state.sources.length)startSource(next);
    else{state.retrying=false;showMessage('Ce flux ne répond pas. Aucun autre flux vérifié et compatible n’a été trouvé.')}
  }
  async function loadChannelFallbacks(channel){
    if(!channel.id)return;
    try{
      const response=await fetch(HEALTH_API+encodeURIComponent(channel.id)+'.json',{cache:'no-cache'});
      if(!response.ok)return;
      const detail=await response.json();
      const previous=healthOf(channel);
      const verifiedStatus=['online','offline','regional','unchecked','none'].includes(detail.availability)?detail.availability:(detail.online?'online':'unconfirmed');
      state.health.set(channel.id,{...previous,status:verifiedStatus,availability:detail.availability||verifiedStatus,online:!!detail.online,score:Number(detail.score)||previous.score,streams:Number(detail.stream_count)||previous.streams});
      render();
      const backups=(detail.streams||[])
        .filter(s=>s&&s.url&&/^https:\/\//i.test(s.url)&&s.health?.status==='online'&&s.browser_playable!==false&&Array.isArray(s.sources)&&s.sources.includes('iptv-org'))
        .map(s=>s.url).filter(url=>!state.sources.includes(url));
      return backups;
    }catch(error){console.debug('Flux de secours indisponibles:',error);return []}
  }
  function playChannel(channel){
    stopPlayer();state.selected=channel;state.sources=[channel.url];state.sourceIndex=0;state.retrying=false;render();
    $('nowTitle').textContent=channel.name;$('nowMeta').textContent=labelCountry(channel)+' · '+channel.group;
    $('playerEmpty').classList.add('is-hidden');
    showMessage('Connexion au flux…');
    const selectedUrl=channel.url;
    if(channel.youtubeChannelId){
      video.hidden=true;
      const frame=document.createElement('iframe');frame.className='official-player';frame.title=channel.name+' - direct officiel';frame.src='https://www.youtube-nocookie.com/embed/live_stream?channel='+encodeURIComponent(channel.youtubeChannelId)+'&autoplay=1';frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';frame.allowFullscreen=true;frame.referrerPolicy='strict-origin-when-cross-origin';video.parentElement.append(frame);
      showMessage('Direct officiel YouTube. La lecture dépend de la disponibilité du direct du diffuseur. ');
      const link=document.createElement('a');link.href=channel.externalUrl||('https://www.youtube.com/channel/'+channel.youtubeChannelId+'/live');link.target='_blank';link.rel='noopener noreferrer';link.textContent='Ouvrir sur YouTube';link.className='player-external-link';$('playerMessage').append(link);
      video.parentElement.scrollIntoView({behavior:'smooth',block:'center'});return;
    }
    if(channel.externalUrl){
      video.hidden=true;showMessage('Accès au direct sur la plateforme officielle du diffuseur. ');
      const link=document.createElement('a');link.href=channel.externalUrl;link.target='_blank';link.rel='noopener noreferrer';link.textContent='Regarder sur le site officiel';link.className='player-external-link';$('playerMessage').append(link);
      video.parentElement.scrollIntoView({behavior:'smooth',block:'center'});return;
    }
    state.fallbackPromise=loadChannelFallbacks(channel).then(backups=>{if(state.selected?.url===selectedUrl)state.sources.push(...backups)});
    startSource(0);
    video.scrollIntoView({behavior:'smooth',block:'center'});
  }
  async function loadHealth(){
    try{
      const response=await fetch(HEALTH_INDEX,{cache:'no-cache'});
      if(!response.ok)throw new Error('HTTP '+response.status);
      const index=await response.json();
      state.health=NdallaHealth.parseIndex(index);state.healthLoaded=state.health.size>0;
      $('healthInfo').textContent=state.healthLoaded?'Disponibilité estimée selon les derniers contrôles externes. Les chaînes régionales ou non vérifiées ne sont pas supprimées.':'Les états des chaînes ne sont pas encore disponibles.';
      render();
    }catch(error){
      $('healthInfo').textContent='Contrôle externe momentanément indisponible. Les chaînes restent accessibles dans le catalogue.';
      console.warn('Ndalla TV health index:',error);
    }
  }
  $('search').addEventListener('input',()=>{state.visible=PAGE_SIZE;render()});
  ['countryFilter','languageFilter','categoryFilter','availabilityFilter'].forEach(id=>$(id).addEventListener('change',()=>{state.visible=PAGE_SIZE;render()}));
  $('quickFilters').addEventListener('click',e=>{const btn=e.target.closest('[data-filter]');if(!btn)return;state.active=btn.dataset.filter;document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('active',x===btn));state.visible=PAGE_SIZE;render()});
  $('loadMore').addEventListener('click',()=>{state.visible+=PAGE_SIZE;render()});
  async function enterPlayerFullscreen(){
    const box=video.parentElement;
    try{
      if(!document.fullscreenElement&&box.requestFullscreen)await box.requestFullscreen();
      try{await screen.orientation?.lock?.('landscape')}catch(error){console.debug('Orientation lock not supported:',error)}
    }catch(error){showMessage('Le plein écran n’est pas disponible sur cet appareil.')}
  }
  async function leavePlayerFullscreen(){
    try{if(document.fullscreenElement)await document.exitFullscreen()}catch(error){console.debug('Fullscreen exit:',error)}
    try{screen.orientation?.unlock?.()}catch{}
  }
  $('fullscreenBtn').addEventListener('click',()=>document.fullscreenElement?leavePlayerFullscreen():enterPlayerFullscreen());
  document.addEventListener('fullscreenchange',()=>{
    $('fullscreenBtn').textContent=document.fullscreenElement?'↙ Quitter le plein écran':'⛶ Plein écran';
    if(!document.fullscreenElement){try{screen.orientation?.unlock?.()}catch{}}
  });
  // Android hardware Back: leave the immersive player before navigating away.
  if(history.pushState){
    history.pushState({ndallaPlayer:true},'',location.href);
    window.addEventListener('popstate',()=>{
      if(document.fullscreenElement){leavePlayerFullscreen();history.pushState({ndallaPlayer:true},'',location.href);return}
      history.pushState({ndallaPlayer:true},'',location.href);
    });
  }
  document.addEventListener('keydown',event=>{
    if((event.key==='Escape'||event.key==='Backspace')&&document.fullscreenElement){
      event.preventDefault();leavePlayerFullscreen();
    }
  });
  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();state.installPrompt=e;$('installBtn').hidden=false});
  $('installBtn').addEventListener('click',async()=>{if(!state.installPrompt)return;state.installPrompt.prompt();await state.installPrompt.userChoice;state.installPrompt=null;$('installBtn').hidden=true});
  async function loadPlaylist(){
    try{
      const response=await fetch(PLAYLIST,{cache:'no-cache'});
      if(!response.ok)throw new Error('HTTP '+response.status);
      state.all=NdallaM3U.parse(await response.text());
      if(!state.all.length)throw new Error('Catalogue vide');setupFilters();render();$('status').textContent='';
      $('healthInfo').textContent='Catalogue chargé directement depuis la playlist publique iptv-org index.m3u. Les chaînes et leurs métadonnées proviennent de cette source.';
    }catch(error){$('status').textContent='Impossible de charger le catalogue. Vérifiez votre connexion puis actualisez la page.';$('channelCount').textContent='Indisponible';console.error('Ndalla TV playlist:',error)}
  }
  if('serviceWorker'in navigator&&location.protocol!=='file:')window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
  loadPlaylist();loadHealth();
})();
