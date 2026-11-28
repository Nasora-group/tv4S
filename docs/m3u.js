// Analyse des listes M3U (utilisable dans le navigateur et dans les tests Node).
(function (root) {
  // Chaînes d'un bouquet payant : écartées même si la source les référence.
  const PAID = /\b(canal\s?\+|bein|rmc sport|sky sports?|ocs)(?![a-z])/i;

  function attr(line, name) {
    const m = line.match(new RegExp(name + '="([^"]*)"'));
    return m ? m[1].trim() : '';
  }

  // Le nom suit la première virgule située hors des guillemets.
  function title(line) {
    let quoted = false;
    for (let i = 0; i < line.length; i++) {
      if (line[i] === '"') quoted = !quoted;
      else if (line[i] === ',' && !quoted) return line.slice(i + 1).trim();
    }
    return '';
  }

  function kind(url) {
    if (/(youtube\.com|youtu\.be|twitch\.tv|dailymotion\.com)\//i.test(url)) return 'web';
    if (/\.mpd(\?|$)/i.test(url)) return 'dash';
    return 'stream';
  }

  function parse(text) {
    const out = [];
    let cur = null;
    for (const raw of String(text).split(/\r?\n/)) {
      const line = raw.trim();
      if (line.startsWith('#EXTINF')) {
        const full = title(line) || attr(line, 'tvg-name') || 'Sans nom';
        cur = {
          name: full.replace(/[ⓈⒼⓎⓉⒹ]/g, '').trim(),
          geo: full.includes('Ⓖ'),
          logo: attr(line, 'tvg-logo'),
          group: attr(line, 'group-title') || 'Autres'
        };
      } else if (line && !line.startsWith('#')) {
        if (cur && /^https?:\/\//i.test(line)) out.push({ ...cur, url: line, kind: kind(line) });
        cur = null;
      }
    }
    return out;
  }

  const freeOnly = list => list.filter(c => !PAID.test(c.name));

  // Réunit deux listes sans répéter une adresse dans un même groupe.
  function merge(first, second) {
    const seen = new Set();
    return [...first, ...second].filter(c => {
      const key = c.group + '|' + c.url;
      return !seen.has(key) && seen.add(key);
    });
  }

  const api = { parse, freeOnly, merge };
  if (typeof module !== 'undefined') module.exports = api;
  else root.M3U = api;
})(this);
