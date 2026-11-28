(() => {
  const SOURCE = 'https://raw.githubusercontent.com/Free-TV/IPTV/master/playlist.m3u8';
  const PAGE = 100;
  const $ = id => document.getElementById(id);
  const video = $('video');

  // Le stockage du navigateur peut être indisponible (navigation privée, quota).
  const store = {
    get(k, d) { try { const v = localStorage.getItem('tv4s.' + k); return v ? JSON.parse(v) : d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem('tv4s.' + k, JSON.stringify(v)); } catch {} },
    del(k) { try { localStorage.removeItem('tv4s.' + k); } catch {} }
  };

  let channels = [], shown = PAGE, current = null, hls = null, onlyFav = false, timer = null;
  const favs = new Set(store.get('favs', []));
  const fold = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  // Une page https ne peut pas lire un flux http (contenu mixte).
  const blocked = c => c.kind === 'dash' || (location.protocol === 'https:' && c.kind === 'stream' && c.url.startsWith('http:'));

  function setChannels(list, preferred) {
    channels = list.filter(c => !blocked(c));
    const groups = [...new Set(channels.map(c => c.group))].sort((a, b) => a.localeCompare(b, 'fr'));
    $('group').replaceChildren(new Option('Tous les pays et catégories', ''), ...groups.map(g => new Option(g, g)));
    if (groups.includes(preferred)) $('group').value = preferred;
    shown = PAGE;
    render();
  }

  function filtered() {
    const q = fold($('search').value.trim()), g = $('group').value;
    // Une recherche porte sur toutes les chaînes, quel que soit le pays choisi.
    return channels.filter(c =>
      (q ? fold(c.name).includes(q) : !g || onlyFav || c.group === g) &&
      (!onlyFav || favs.has(c.url)));
  }

  function el(tag, props, ...kids) {
    const n = Object.assign(document.createElement(tag), props);
    n.append(...kids);
    return n;
  }

  function row(c) {
    let logo = el('span', { className: 'ph' });
    if (/^https:/.test(c.logo)) {
      logo = el('img', { src: c.logo, alt: '', loading: 'lazy', referrerPolicy: 'no-referrer' });
      logo.onerror = () => logo.replaceWith(el('span', { className: 'ph' }));
    }
    const note = [c.group, c.geo && 'limitée à certains pays', c.kind === 'web' && 'lien externe'].filter(Boolean).join(' · ');
    const ch = el('button', { type: 'button', className: 'ch', onclick: () => play(c) },
      logo, el('span', {}, c.name, el('small', {}, note)));
    const star = el('button', { type: 'button', className: 'star', title: 'Favori', onclick: () => {
      favs.has(c.url) ? favs.delete(c.url) : favs.add(c.url);
      store.set('favs', [...favs]);
      render();
    } }, '★');
    star.setAttribute('aria-pressed', favs.has(c.url));
    return el('li', { className: current && current.url === c.url ? 'active' : '' }, ch, star);
  }

  function render() {
    const f = filtered();
    $('list').replaceChildren(...f.slice(0, shown).map(row));
    $('status').textContent = f.length ? `${f.length} chaîne${f.length > 1 ? 's' : ''}` : 'Aucune chaîne trouvée.';
    $('more').hidden = f.length <= shown;
  }

  function stop() {
    clearTimeout(timer);
    if (hls) { hls.destroy(); hls = null; }
    video.removeAttribute('src');
    video.load();
  }

  function fail(c) {
    if (current !== c) return;
    stop();
    $('now').textContent = `${c.name} : lecture impossible (chaîne hors ligne, limitée à votre pays ou bloquée par le navigateur).`;
    $('external').hidden = false;
  }

  function play(c) {
    stop();
    current = c;
    render();
    $('external').href = c.url;
    $('external').hidden = c.kind !== 'web';
    if (c.kind === 'web') { $('now').textContent = `${c.name} se regarde sur le site de la chaîne.`; return; }
    $('now').textContent = `${c.name} : connexion…`;
    timer = setTimeout(() => fail(c), 20000);
    const start = () => video.play().catch(() => { $('now').textContent = `${c.name} : appuyez sur lecture.`; clearTimeout(timer); });
    const isHls = /\.m3u8(\?|$)/i.test(c.url);
    if (isHls && window.Hls && Hls.isSupported()) {
      let recovered = false;
      hls = new Hls();
      hls.on(Hls.Events.ERROR, (_, d) => {
        if (!d.fatal) return;
        if (d.type === Hls.ErrorTypes.MEDIA_ERROR && !recovered) { recovered = true; hls.recoverMediaError(); }
        else fail(c);
      });
      hls.on(Hls.Events.MANIFEST_PARSED, start);
      hls.loadSource(c.url);
      hls.attachMedia(video);
    } else {
      video.src = c.url;
      start();
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  video.addEventListener('playing', () => { clearTimeout(timer); if (current) $('now').textContent = current.name; });
  video.addEventListener('error', () => { if (current && !hls && video.getAttribute('src')) fail(current); });

  async function fetchList(url) {
    const r = await fetch(url, { signal: AbortSignal.timeout(20000) });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const list = M3U.parse(await r.text());
    if (!list.length) throw new Error('liste vide');
    return list;
  }

  async function loadDefault() {
    $('status').textContent = 'Chargement des chaînes…';
    // La sélection TV4S est locale : elle reste disponible si la source distante échoue.
    const selection = await fetchList('selection.m3u').catch(() => []);
    let remote;
    try {
      remote = M3U.freeOnly(await fetchList(SOURCE));
      store.set('cache', remote);
    } catch {
      remote = store.get('cache', []);
    }
    const list = M3U.merge(selection, remote);
    if (list.length) setChannels(list, 'France');
    else $('status').textContent = 'Impossible de charger les chaînes. Vérifiez la connexion puis rechargez la page.';
  }

  function useCustom(list) {
    store.set('custom', list);
    setChannels(list);
    $('dlg').close();
  }

  $('search').oninput = () => { shown = PAGE; render(); };
  $('group').onchange = () => { $('search').value = ''; shown = PAGE; render(); };
  $('more').onclick = () => { shown += PAGE; render(); };
  $('favBtn').onclick = () => { onlyFav = !onlyFav; $('favBtn').setAttribute('aria-pressed', onlyFav); shown = PAGE; render(); };
  $('importBtn').onclick = () => { $('dlgError').textContent = ''; $('dlg').showModal(); };
  $('load').onclick = async () => {
    try {
      const file = $('m3uFile').files[0], url = $('m3uUrl').value.trim();
      if (file) {
        const list = M3U.parse(await file.text());
        if (!list.length) throw new Error('liste vide');
        useCustom(list);
      } else if (url) useCustom(await fetchList(url));
      else $('dlgError').textContent = 'Indiquez une adresse ou un fichier.';
    } catch (e) {
      $('dlgError').textContent = `Chargement impossible (${e.message}). Si l'adresse est refusée, téléchargez le fichier puis importez-le.`;
    }
  };
  $('reset').onclick = () => { store.del('custom'); $('dlg').close(); loadDefault(); };

  const custom = store.get('custom', null);
  custom ? setChannels(custom) : loadDefault();
})();
