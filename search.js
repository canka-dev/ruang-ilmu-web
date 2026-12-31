// Pencarian Beranda. Data dibaca hanya saat mencari; yang disimpan di memori hanya alamat hasil dan cuplikan.
(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const CACHE = 'ruang-ilmu-data', PAGE = 20;
  const TYPES = [['quran', "Al-Qur'an"], ['cerita', 'Ruang Cerita'], ['sains', 'Sains'], ['tafsir', 'Tafsir'], ['hadits', 'Hadits']];
  const state = { job: null, manifest: null, groups: {}, scroll: 0, query: '' };
  const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const low = v => String(v).toLocaleLowerCase('id');
  const norm = v => low(v).replace(/[^a-z0-9]/g, '');
  const mb = n => (n / 1e6).toLocaleString('id', { maximumFractionDigits: 1 }) + ' MB';
  const url = path => './' + path;
  const hashed = (path, f) => path.startsWith('assets/quran/') || path.startsWith('assets/tafsir/') ? url(path) + '?v=' + f.h : url(path);
  const typeOf = path => path.startsWith('assets/quran/surah') ? 'quran' : path.startsWith('assets/tafsir/') ? 'tafsir'
    : /assets\/hadits\/(bukhari|muslim)/.test(path) ? 'hadits' : path.startsWith('assets/sains/') ? 'sains' : 'cerita';
  const chosen = () => [...document.querySelectorAll('#search-types input:checked')].map(i => i.value);
  const status = text => { $('#search-status').textContent = text; };
  const progress = text => { $('#search-progress').hidden = !text; $('#search-progress-text').textContent = text; };

  async function json(path, signal) {
    const r = await fetch(path, { signal });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  }
  // Cuplikan disalin per karakter agar teks sumber yang besar bisa dilepas dari memori.
  function snippet(text, term) {
    const at = Math.max(0, low(text).indexOf(term) - 60);
    return (at ? '…' : '') + [...text.slice(at, at + 170)].join('').replace(/\s+/g, ' ') + (text.length > at + 170 ? '…' : '');
  }
  const plain = html => html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');

  function render(type) {
    const g = state.groups[type];
    const box = $('#search-group-' + type);
    if (!g) return;
    const label = TYPES.find(t => t[0] === type)[1];
    box.innerHTML = `<h3>${label} (${g.items.length})</h3>` + (g.note ? `<p class="muted">${esc(g.note)}</p>` : '')
      + g.items.slice(0, g.shown).map((it, i) => `<button type="button" class="hadits-item" data-result="${type}:${i}"><strong>${esc(it.title)}</strong><span>${esc(it.text || '')}</span></button>`).join('')
      + (g.items.length > g.shown ? `<button type="button" class="quran-back" data-more="${type}">Tampilkan lagi</button>` : '');
  }
  const add = (type, item) => (state.groups[type] ||= { items: [], shown: PAGE, note: '' }).items.push(item);

  // Nama surah dan nomor ayat (2:152) tidak memerlukan unduhan besar.
  async function quick(query) {
    const surahs = await json('./assets/quran/index.json');
    const ref = query.match(/^(\d{1,3})\s*:\s*(\d{1,3})$/);
    if (ref) {
      const s = surahs[ref[1] - 1], n = +ref[2];
      if (!s || n < 1 || n > s.verseCount) return 'Ayat tidak ditemukan.';
      let text = '';
      try {
        const d = await json(`./assets/quran/surah-${String(s.number).padStart(3, '0')}.json`);
        text = d.verses.find(v => v.number === n).translations.id[0].text;
      } catch (_) { text = 'Teks ayat belum tersimpan di perangkat.'; }
      add('quran', { title: `QS ${s.name} ${s.number}:${n}`, text, ref: `${s.number}:${n}` });
      add('tafsir', { title: `Tafsir ${s.name} ayat ${n}`, surah: s.number, ayah: n });
      return 'done';
    }
    const key = norm(query);
    if (key.length >= 3) for (const s of surahs) if (norm(s.name).includes(key))
      add('quran', { title: `Surah ${s.number}. ${s.name}`, text: `${s.meaningId} · ${s.verseCount} ayat`, ref: `${s.number}:1`, order: s.number });
    return '';
  }

  async function missing(types) {
    const saved = new Set();
    if (window.caches) for (const name of await caches.keys()) for (const req of await (await caches.open(name)).keys()) saved.add(req.url);
    return Object.entries(state.manifest.files)
      .filter(([path, f]) => types.includes(typeOf(path)) && !saved.has(new URL(hashed(path, f), location.href).href))
      .map(([, f]) => f);
  }

  // Satu pembaca per jenis data: menambahkan hasil yang cocok dari satu berkas.
  async function scanner(type, signal) {
    const terms = low(state.query).split(/\s+/).filter(Boolean);
    const has = text => { const t = low(text); return terms.every(w => t.includes(w)); };
    const hit = (item, text) => add(type, { ...item, text: snippet(text, terms[0]) });
    const surahs = await json('./assets/quran/index.json', signal);
    if (type === 'quran') return (d) => {
      for (const v of d.verses) for (const t of v.translations.id || []) if (has(t.text))
        hit({ title: `QS ${d.surah.name} ${d.surah.number}:${v.number}`, ref: `${d.surah.number}:${v.number}`, order: d.surah.number * 1000 + v.number }, t.text);
    };
    if (type === 'tafsir') return (d, path) => {
      const n = +path.match(/(\d+)\.json$/)[1];
      for (const [key, v] of Object.entries(d)) {
        if (typeof v?.text !== 'string') continue;
        const text = plain(v.text);
        if (!has(text)) continue;
        const ayah = Math.min(...(v.ayah_keys?.length ? v.ayah_keys : [key]).map(k => +k.split(':')[1]));
        hit({ title: `Tafsir ${surahs[n - 1].name} ayat ${ayah}`, surah: n, ayah, order: n * 1000 + ayah }, text);
      }
    };
    if (type === 'hadits') {
      const index = await json('./assets/hadits/index.json', signal);
      const match = {};
      for (const c of index.collections) match[c.key] = await window.RIHadits.matcher(state.query, c.key);
      return (rows, path) => {
        const file = path.split('/').pop();
        const c = index.collections.find(x => file.startsWith(x.key));
        const book = c.books.find(b => b.file === file);
        for (const r of rows) if (match[c.key](r, book)) {
          const text = [r[2], r[3]].find(t => t && has(t)) || r[2] || r[3] || '';
          hit({ title: `${c.name} no. ${window.RIHadits.number(r[1])}`, key: c.key, id: r[0], order: r[0] + (c.key === 'muslim' ? 1e6 : 0) }, text);
        }
      };
    }
    if (type === 'sains') return d => {
      for (const group of ['sains', 'kisahLainnya', 'renungan']) for (const a of d[group]) {
        const text = [a.title, a.category, a.body, a.bodyEn].join(' ').replace(/!\[[^\]]*\]\([^)]*\)|[#*>_]/g, ' ');
        const to = group === 'sains' ? 'sains' : 'cerita';
        if (state.types.includes(to) && has(text)) add(to, { title: a.title, article: a.id, text: snippet(text, terms[0]) });
      }
    };
    const list = await json('./assets/kisah_nabi/index.json', signal);
    const articles = list.categories.flatMap(c => c.folders.flatMap(f => f.articles));
    return (md, path) => {
      const a = articles.find(x => path.endsWith('/' + x.file));
      const text = a && (a.title + ' ' + md).replace(/[#*>_]/g, ' ');
      if (a && has(text)) hit({ title: a.title, kisah: a.id }, text);
    };
  }

  async function scan(job) {
    const files = Object.entries(state.manifest.files);
    let lost = false;
    // Sains, Kisah Lainnya, dan Renungan berada di satu berkas.
    const order = TYPES.map(t => t[0]).filter(t => state.types.includes(t) || (t === 'sains' && state.types.includes('cerita')));
    for (const type of order) {
      const list = files.filter(([p]) => typeOf(p) === type && !p.endsWith('index.json'));
      const label = TYPES.find(t => t[0] === type)[1];
      let done = 0, ok = 0;
      let read;
      try { read = await scanner(type, job.signal); } catch (_) { read = null; }
      for (let i = 0; read && i < list.length; i += 3) {
        progress(`${label}: ${done} dari ${list.length} berkas`);
        const parts = await Promise.all(list.slice(i, i + 3).map(async ([path, f]) => {
          try {
            const r = await fetch(hashed(path, f), { signal: job.signal });
            if (!r.ok) throw new Error('HTTP ' + r.status);
            return [path, await r.text()];
          } catch (_) { return null; }
        }));
        if (job !== state.job) return;
        for (const part of parts) {
          done++;
          if (!part) continue;
          try { read(part[0].endsWith('.md') ? part[1] : JSON.parse(part[1]), part[0]); ok++; } catch (e) { console.error(e); }
          await new Promise(resolve => setTimeout(resolve, 0));
          if (job !== state.job) return;
        }
        if (!$('#search-page').classList.contains('active')) return stop('Pencarian dihentikan karena halaman ditinggalkan. Hasil belum lengkap; tekan Cari untuk melanjutkan.');
      }
      const note = ok < list.length || !read ? `Hasil belum lengkap: ${ok} dari ${list.length} berkas diperiksa. Sisanya perlu koneksi internet.` : '';
      if (note) lost = true;
      for (const t of type === 'sains' ? ['sains', 'cerita'] : [type]) {
        if (!state.types.includes(t)) continue;
        const g = state.groups[t] ||= { items: [], shown: PAGE, note: '' };
        g.note = note || g.note;
        g.items.sort((a, b) => (a.order || 0) - (b.order || 0));
        render(t);
      }
    }
    progress('');
    state.job = null;
    const total = Object.values(state.groups).reduce((n, g) => n + g.items.length, 0);
    status(`${total} hasil untuk “${state.query}”.` + (lost ? (navigator.onLine ? ' Sebagian data gagal dimuat, hasil belum lengkap.' : ' Anda offline dan data belum lengkap, jadi hasil belum lengkap.') : ''));
  }

  function stop(message) { state.job?.abort(); state.job = null; progress(''); status(message); }

  function reset() {
    state.job?.abort(); state.job = null; state.groups = {};
    progress(''); status(''); $('#search-confirm').hidden = true;
    TYPES.forEach(([t]) => { $('#search-group-' + t).innerHTML = ''; });
  }

  async function run(confirmed = false) {
    reset();
    const query = $('#search-input').value.trim();
    state.query = query; state.types = chosen();
    if (!query) return;
    const job = state.job = new AbortController();
    progress('Menyiapkan pencarian…');
    try {
      const fast = await quick(query);
      if (job !== state.job) return;
      render('quran'); render('tafsir');
      if (fast) { state.job = null; progress(''); status(fast === 'done' ? '' : fast); return; }
      if (query.length < 3) { state.job = null; progress(''); status('Ketik minimal 3 huruf, atau nomor ayat seperti 2:152.'); return; }
      if (!state.types.length) { state.job = null; progress(''); status('Pilih minimal satu jenis.'); return; }
      state.manifest ||= await json('./assets/search/manifest.json');
      const need = await missing(state.types);
      if (job !== state.job) return;
      const size = need.reduce((n, f) => n + f.g, 0);
      if (!confirmed && size > 5e5 && navigator.onLine) {
        state.job = null; progress('');
        $('#search-confirm-text').textContent = `Perlu mengunduh sekitar ${mb(size)} (${need.length} berkas). Data disimpan di perangkat untuk pencarian berikutnya.`;
        $('#search-confirm').hidden = false;
        return;
      }
      await scan(job);
    } catch (e) {
      console.error(e);
      if (job === state.job) stop('Pencarian belum dapat dijalankan. Periksa koneksi lalu coba lagi.');
    }
  }

  function open(type, it) {
    state.scroll = window.scrollY;
    if (state.job) stop('Pencarian dihentikan saat hasil dibuka. Hasil belum lengkap; tekan Cari untuk melanjutkan.');
    if (it.ref) window.RIQuran.openSearch(it.ref);
    else if (type === 'tafsir') window.RITafsir.open(it.surah, it.ayah);
    else if (it.key) window.RIHadits.openResult(it.key, it.id);
    else if (it.kisah) window.RIKisah.open(it.kisah);
    else window.RISains.open(it.article);
  }

  function start(query) {
    history.pushState({ riPage: 'search' }, '', '#search');
    window.RINavigate('search');
    $('#search-input').value = query;
    $('#search-clear').hidden = !query;
    run();
  }

  $('#home-search-form').addEventListener('submit', e => { e.preventDefault(); const v = $('#home-search').value.trim(); $('#home-search').blur(); $('#home-search').value = ''; if (v) start(v); });
  $('#search-form').addEventListener('submit', e => { e.preventDefault(); $('#search-input').blur(); run(); });
  $('#search-input').addEventListener('input', e => { $('#search-clear').hidden = !e.target.value; if (!e.target.value) reset(); });
  $('#search-clear').addEventListener('click', () => { $('#search-input').value = ''; $('#search-clear').hidden = true; reset(); $('#search-input').focus(); });
  $('#search-go').addEventListener('click', () => run(true));
  $('#search-cancel').addEventListener('click', () => { stop('Pencarian dibatalkan. Hasil belum lengkap.'); });
  $('#search-results').addEventListener('click', e => {
    const more = e.target.closest('[data-more]');
    if (more) { state.groups[more.dataset.more].shown += PAGE; render(more.dataset.more); return; }
    const b = e.target.closest('[data-result]');
    if (!b) return;
    const [type, i] = b.dataset.result.split(':');
    open(type, state.groups[type].items[i]);
  });
  window.addEventListener('popstate', e => {
    if (e.state?.riPage === 'search') requestAnimationFrame(() => window.scrollTo({ top: state.scroll, behavior: 'instant' }));
  });
})();
