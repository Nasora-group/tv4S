(() => {
  'use strict';
  const PLAYLIST='https://iptv-org.github.io/iptv/index.m3u', PAGE_SIZE=36;
  const $=id=>document.getElementById(id), video=$('video');
  const state={all:[],visible:PAGE_SIZE,active:'all',selected:null,hls:null,installPrompt:null};
  const favorites=new Set(readStore('favorites',[]));
  function readStore(key,fallback){try{return JSON.parse(localStorage.getItem('ndalla.'+key))??fallback}catch{return fallback}}
  function saveStore(key,value){try{localStorage.setItem('ndalla.'+key,JSON.stringify(value))}catch{}}
  const safeLogo=url=>/^https:\/\//i.test(url||'');
  const countryNames=new Intl.DisplayNames(['fr'],{type:'region'});
  const labelCountry=c=>{const code=(c.country||'').toUpperCase();if(!code||code==='AUTRES')return 'Autres';return /^[A-Z]{2}$/.test(code)?(countryNames.of(code)||code):c.country};
  const unique=arr=>[...new Set(arr.filter(Boolean))].sort((a,b)=>a.localeCompare(b,'fr'));
  const languagesOf=c=>(c.language||'').split(/[;,|]/).map(x=>x.trim()).filter(Boolean);
  function filtered(){
    const q=$('search').value.trim().toLocaleLowerCase('fr'), country=$('countryFilter').value, language=$('languageFilter').value, category=$('categoryFilter').value;
    return state.all.filter(c=>(!q||[c.name,c.country,c.group,c.language].join(' ').toLocaleLowerCase('fr').includes(q))&&(!country||labelCountry(c)===country)&&(!language||languagesOf(c).includes(language))&&(!category||c.group===category)&&(state.active!=='favorites'||favorites.has(c.url)));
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
    const meta=document.createElement('small');meta.textContent=labelCountry(c)+' · '+c.group;
    details.append(name,meta);play.append(logo,details);
    const fav=document.createElement('button');fav.type='button';fav.className='favorite-btn';fav.textContent=favorites.has(c.url)?'♥':'♡';fav.setAttribute('aria-label',favorites.has(c.url)?'Retirer des favoris':'Ajouter aux favoris');fav.setAttribute('aria-pressed',String(favorites.has(c.url)));
    fav.addEventListener('click',()=>{favorites.has(c.url)?favorites.delete(c.url):favorites.add(c.url);saveStore('favorites',[...favorites]);render()});
    play.addEventListener('click',()=>playChannel(c));card.append(play,fav);return card;
  }
  function render(){
    const list=filtered();$('channelGrid').replaceChildren(...list.slice(0,state.visible).map(channelCard));
    $('channelCount').textContent=list.length.toLocaleString('fr')+' chaîne'+(list.length>1?'s':'');
    $('status').textContent=list.length?'':'Aucune chaîne ne correspond à votre recherche.';
    $('loadMore').hidden=list.length<=state.visible;
  }
  function stopPlayer(){if(state.hls){state.hls.destroy();state.hls=null}video.pause();video.removeAttribute('src');video.load()}
  function showMessage(message){$('playerMessage').textContent=message}
  function playChannel(channel){
    stopPlayer();state.selected=channel;render();$('nowTitle').textContent=channel.name;$('nowMeta').textContent=labelCountry(channel)+' · '+channel.group;
    $('playerEmpty').classList.add('is-hidden');showMessage('Connexion au flux…');
    const start=()=>video.play().then(()=>showMessage('')).catch(()=>showMessage('Appuyez sur lecture pour démarrer le direct.'));
    const failed=()=>showMessage('Ce flux ne répond pas actuellement. Essayez une autre chaîne.');
    video.onerror=failed;
    if(/\.m3u8(?:$|\?)/i.test(channel.url)&&window.Hls&&Hls.isSupported()){
      state.hls=new Hls({enableWorker:true,lowLatencyMode:false});
      state.hls.on(Hls.Events.ERROR,(_,data)=>{if(data.fatal){failed();stopPlayer()}});
      state.hls.on(Hls.Events.MANIFEST_PARSED,start);state.hls.loadSource(channel.url);state.hls.attachMedia(video);
    }else{video.src=channel.url;video.addEventListener('loadedmetadata',start,{once:true});video.load()}
    video.scrollIntoView({behavior:'smooth',block:'center'});
  }
  $('search').addEventListener('input',()=>{state.visible=PAGE_SIZE;render()});
  $('countryFilter').addEventListener('change',()=>{state.visible=PAGE_SIZE;render()});
  $('languageFilter').addEventListener('change',()=>{state.visible=PAGE_SIZE;render()});
  $('categoryFilter').addEventListener('change',()=>{state.visible=PAGE_SIZE;render()});
  $('quickFilters').addEventListener('click',e=>{const btn=e.target.closest('[data-filter]');if(!btn)return;state.active=btn.dataset.filter;document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('active',x===btn));state.visible=PAGE_SIZE;render()});
  $('loadMore').addEventListener('click',()=>{state.visible+=PAGE_SIZE;render()});
  $('fullscreenBtn').addEventListener('click',()=>{const box=video.parentElement;if(document.fullscreenElement)document.exitFullscreen?.();else box.requestFullscreen?.()});
  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();state.installPrompt=e;$('installBtn').hidden=false});
  $('installBtn').addEventListener('click',async()=>{if(!state.installPrompt)return;state.installPrompt.prompt();await state.installPrompt.userChoice;state.installPrompt=null;$('installBtn').hidden=true});
  async function loadPlaylist(){
    try{const response=await fetch(PLAYLIST,{cache:'no-cache'});if(!response.ok)throw new Error('HTTP '+response.status);const channels=NdallaM3U.parse(await response.text());if(!channels.length)throw new Error('Catalogue vide');state.all=channels;setupFilters();render();$('status').textContent=''}
    catch(error){$('status').textContent='Impossible de charger le catalogue. Vérifiez votre connexion puis actualisez la page.';$('channelCount').textContent='Indisponible';console.error('Ndalla TV playlist:',error)}
  }
  if('serviceWorker'in navigator&&location.protocol!=='file:')window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
  loadPlaylist();
})();