// Hadits Sahih al-Bukhari dan Muslim (hanya baca). Isi berasal dari assets/hadits/.
(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const DIR = './assets/hadits/', CACHE = 'ruang-ilmu-hadits', PAGE = 30;
  const state = { index: null, key: 'bukhari', book: '', files: new Map(), rows: [], shown: 0, job: null, scroll: 0, size: 16, justify: false, current: null, token: 0 };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('show'); setTimeout(() => t.classList.remove('show'), 2400); };
  // Format nomor sama dengan APK: 279.04 -> 279d.
  function number(n) {
    const s = String(n);
    if (s[0] === 'i') return s.slice(1); // Pembukaan Muslim: nomor internal, seperti APK.
    const m = s.match(/^(\d+)\.(\d\d)$/);
    return m && +m[2] >= 1 && +m[2] <= 26 ? m[1] + String.fromCharCode(96 + +m[2]) : s;
  }
  const collection = () => state.index.collections.find(c => c.key === state.key);
  // Nama kitab seperti HadithBooks di APK: label() untuk daftar, full() untuk pembaca.
  const label = b => b.label;
  const full = b => b.label.toLowerCase() === b.title.trim().toLowerCase() ? b.title.trim() : `${b.label} (${b.title.trim()})`;
  const idsOf = b => b.ids.flatMap(([x, y]) => Array.from({ length: y - x + 1 }, (_, i) => x + i));
  const scopeBooks = () => state.book === '' ? collection().books : [collection().books[+state.book]];

  async function loadIndex() {
    if (state.index) return;
    const r = await fetch(DIR + 'index.json');
    if (!r.ok) throw new Error('HTTP ' + r.status);
    state.index = await r.json();
    prune().catch(console.error);
  }
  async function prune() {
    if (!window.caches) return;
    const used = new Set(state.index.collections.flatMap(c => c.books.map(b => b.file)));
    const cache = await caches.open(CACHE);
    for (const req of await cache.keys()) if (!used.has(req.url.split('/').pop())) await cache.delete(req);
  }
  async function loadFile(file, signal) {
    if (!state.files.has(file)) {
      const r = await fetch(DIR + file, { signal });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      state.files.set(file, await r.json());
    }
    return state.files.get(file);
  }

  const card = ({ row, book }) => `<button type="button" class="hadits-item" data-hadis="${row[0]}"><strong>Hadis No. ${esc(number(row[1]))}</strong>${book.title ? `<small>Kitab: ${esc(label(book))}</small>` : ''}<span>${row[2] ? 'ID: ' + esc(row[2].slice(0, 200)) : 'Terjemahan Indonesia tidak tersedia.'}</span><span class="muted">${row[3] ? 'EN: ' + esc(row[3].slice(0, 200)) : 'English translation unavailable.'}</span></button>`;
  function progress(text) {
    $('#hadits-progress').hidden = !text;
    $('#hadits-progress-text').textContent = text || '';
  }
  function cancel() { state.job?.abort(); state.job = null; progress(''); }

  // Urutan seperti APK: hadith_id. File kitab dimuat hanya bila barisnya dibutuhkan.
  async function showMore(job) {
    let part;
    if (state.query) part = state.rows.slice(state.shown, state.shown + PAGE);
    else {
      const ids = state.rows.slice(state.shown, state.shown + PAGE);
      const books = scopeBooks().filter(b => ids.some(id => b.ids.some(([x, y]) => id >= x && id <= y)));
      const found = new Map();
      for (const book of books) for (const row of await loadFile(book.file, job.signal)) found.set(row[0], { row, book });
      part = ids.map(id => found.get(id));
    }
    if (job !== state.job) return;
    state.shown += part.length;
    $('#hadits-list').insertAdjacentHTML('beforeend', part.map(card).join(''));
    $('#hadits-more').hidden = state.shown >= state.rows.length;
  }
  // Aturan pencarian sama dengan ContentDatabase.searchSahihHadith di APK.
  function matcher(q, key = state.key) {
    let pub = q.toLowerCase(), internal = pub;
    const cite = q.match(/(\d+)(?:\.(\d{1,2})|([a-z]))?\s*$/i);
    if (cite && (/^\d+(\.\d{1,2})?[a-z]?$/i.test(q) || /\b(sahih|hr|hadis|hadith|no\.?)\b/i.test(q))) {
      let suffix = cite[2];
      if (cite[3]) suffix = String(cite[3].toLowerCase().charCodeAt(0) - 96);
      pub = cite[1] + (suffix ? '.' + suffix.padStart(2, '0') : '');
      internal = cite[1];
    }
    const id = ['nol','satu','dua','tiga','empat','lima','enam','tujuh','delapan','sembilan','sepuluh'];
    const en = ['zero','one','two','three','four','five','six','seven','eight','nine','ten'];
    const terms = q.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean)
      .map(t => /^\d{1,2}$/.test(t) && +t <= 10 ? [t, id[+t], en[+t]] : [t]);
    const has = text => { const s = text.toLowerCase(); return terms.length > 0 && terms.every(v => v.some(t => s.includes(t))); };
    const publicOf = r => String(r[1])[0] === 'i' ? '' : String(r[1]);
    // Nomor internal: Muslim = hadith_id dikurangi jumlah Bukhari; Bukhari = nomornya sendiri.
    const offset = key === 'muslim' ? Math.max(...state.index.collections[0].books.map(b => b.ids.at(-1)[1])) : 0;
    const internalOf = r => offset ? String(r[0] - offset) : String(r[1]);
    const anyPublic = state.index.collections.find(c => c.key === key).books.some(b => b.numbers.some(n => n[0] !== 'i' && n.includes(pub)));
    return (r, book) => publicOf(r).includes(pub) || (!anyPublic && internalOf(r).includes(internal)) || has(r[2]) || has(r[3]) || has(book.title);
  }
  async function search(job) {
    const match = matcher(state.query);
    const books = scopeBooks();
    let done = 0, failed = 0;
    const found = [];
    for (let i = 0; i < books.length; i += 4) {
      progress(`Mencari… ${done} dari ${books.length} kitab`);
      await Promise.all(books.slice(i, i + 4).map(async book => {
        try {
          for (const row of await loadFile(book.file, job.signal)) if (match(row, book)) found.push({ row, book });
        } catch (_) { failed++; }
        done++;
      }));
      if (job !== state.job) return;
      if (!$('#hadits-page').classList.contains('active')) { cancel(); $('#hadits-status').textContent = 'Pencarian dibatalkan.'; return; }
    }
    progress('');
    state.rows = found.sort((a, b) => a.row[0] - b.row[0]);
    $('#hadits-status').textContent = `${state.rows.length} hasil · pencarian mencakup kedua bahasa` + (failed ? ` · ${failed} kitab gagal dimuat (perlu online), hasil belum lengkap` : '');
    await showMore(job);
  }
  async function refresh() {
    cancel();
    const job = state.job = new AbortController();
    state.query = $('#hadits-search').value.trim();
    state.rows = []; state.shown = 0;
    $('#hadits-list').innerHTML = ''; $('#hadits-more').hidden = true; $('#hadits-status').textContent = '';
    try {
      if (state.query) await search(job);
      else {
        state.rows = scopeBooks().flatMap(idsOf).sort((a, b) => a - b);
        $('#hadits-status').textContent = `${state.rows.length} hadis`;
        await showMore(job);
      }
    } catch (e) {
      if (job !== state.job) return;
      console.error('Hadits:', e);
      $('#hadits-status').textContent = 'Hadis belum dapat dimuat. Buka sekali saat online, lalu coba lagi.';
    }
  }
  function setup() {
    const c = collection();
    document.querySelectorAll('[data-koleksi]').forEach(b => b.classList.toggle('active', b.dataset.koleksi === state.key));
    $('#hadits-book').innerHTML = `<option value="">Semua kitab (${c.books.reduce((n, b) => n + b.numbers.length, 0)} hadis)</option>` + c.books.map((b, i) => b.title ? `<option value="${i}">${esc(label(b))} (${b.numbers.length})</option>` : '').join('');
    $('#hadits-book').value = state.book;
    refresh();
  }
  async function list() {
    try {
      const first = !state.index;
      await loadIndex();
      if (first || !$('#hadits-list').children.length) setup();
    } catch (e) { console.error(e); $('#hadits-status').textContent = 'Daftar hadis belum dapat dimuat. Coba lagi saat online.'; }
  }

  async function render(key, id, scroll = 0) {
    const token = ++state.token;
    const box = $('#hadis-content');
    $('#hadis-title').textContent = 'Memuat hadis…'; $('#hadis-meta').textContent = ''; box.innerHTML = '';
    $('#hadis-prev').disabled = $('#hadis-next').disabled = $('#hadis-copy').disabled = true;
    try {
      await loadIndex();
      const c = state.index.collections.find(x => x.key === key);
      // hadith_id berurutan di dalam koleksi, tetapi tidak selalu di dalam satu kitab.
      const has = (b, n) => b.ids.some(([x, y]) => n >= x && n <= y);
      const book = c.books.find(b => has(b, id));
      if (!book) throw new Error('Hadis tidak ditemukan');
      const first = Math.min(...c.books.map(b => b.ids[0][0])), last = Math.max(...c.books.map(b => b.ids.at(-1)[1]));
      const row = (await loadFile(book.file)).find(r => r[0] === id);
      if (token !== state.token) return;
      if (!row) throw new Error('Hadis tidak ditemukan');
      const title = `${c.name} • No. ${number(row[1])}`;
      state.current = { key, id, row, title, book: book.title ? full(book) : '', c, first, last };
      $('#hadis-title').textContent = title;
      $('#hadis-meta').textContent = book.title ? 'Kitab: ' + full(book) : '';
      box.innerHTML = c.editions.map(e => {
        const indo = e.lang === 'id', text = indo ? row[2] : row[3];
        const who = e.translator && e.translator !== 'Unknown' ? e.translator : 'tidak disebutkan di metadata';
        return `<section class="tafsir-content card"><h3>${indo ? 'Teks hadis • Bahasa Indonesia' : 'Hadith text • English'}</h3><small class="muted">${indo ? 'Penerjemah' : 'Translator'}: ${esc(who)}</small>${indo && row[4] ? '<p class="hadits-note">Teks sumber terpotong. Ditampilkan apa adanya.</p>' : ''}<div class="hadits-text${text ? '' : ' muted'}">${text ? esc(text) : 'Terjemahan tidak tersedia pada edisi dataset ini.'}</div></section>`;
      }).join('') + `<p class="tafsir-attribution">Dataset dan teks terjemahan: fawazahmed0/hadith-api (API versi 1). Sumber: ${c.editions.map(e => `<a href="${esc(e.url)}" target="_blank" rel="noopener noreferrer">${esc(e.url.split('/').pop())}</a>`).join(' · ')}</p>`;
      style();
      $('#hadis-prev').disabled = id <= first;
      $('#hadis-next').disabled = id >= last;
      $('#hadis-copy').disabled = false;
      window.scrollTo({ top: scroll, behavior: 'instant' });
    } catch (e) {
      if (token !== state.token) return;
      console.error('Hadis:', e);
      $('#hadis-title').textContent = 'Hadis belum dapat dimuat';
      $('#hadis-meta').textContent = 'Buka sekali saat online, lalu coba lagi.';
    }
  }
  function style() {
    document.querySelectorAll('.hadits-text').forEach(el => { el.style.fontSize = state.size + 'px'; el.style.textAlign = state.justify ? 'justify' : 'left'; });
    $('#hadis-justify').classList.toggle('active', state.justify);
  }
  function open(key, id) {
    history.pushState({ riPage: 'hadis', riKey: key, riId: id }, '', `#hadits/${key}/${id}`);
    window.RINavigate('hadis');
    render(key, id);
  }
  // Referensi kajian: dicocokkan lewat arabic_number.
  async function openRef(name, ref) {
    try {
      await loadIndex();
      const c = state.index.collections.find(x => x.name === name);
      const book = c?.books.find(b => b.numbers.includes(ref));
      const row = book && (await loadFile(book.file)).find(r => r[1] === ref);
      if (!row) return toast('Hadis ini tidak tersedia.');
      history.replaceState({ ...history.state, riScroll: window.scrollY }, '');
      open(c.key, row[0]);
    } catch (e) { console.error(e); toast('Hadis belum dapat dimuat. Coba lagi saat online.'); }
  }
  const move = step => {
    const { key, id } = state.current;
    history.replaceState({ riPage: 'hadis', riKey: key, riId: id + step }, '', `#hadits/${key}/${id + step}`);
    window.scrollTo(0, 0);
    render(key, id + step);
  };

  async function openResult(key, id) {
    try { await loadIndex(); } catch (_) { return toast('Hadis belum dapat dimuat.'); }
    open(key, id);
  }
  async function matcherFor(q, key) { await loadIndex(); return matcher(q, key); }
  window.RIHadits = { list, openRef, openResult, matcher: matcherFor, number };
  $('#hadits-list').addEventListener('click', e => {
    const b = e.target.closest('[data-hadis]');
    if (b) { state.scroll = window.scrollY; open(state.key, +b.dataset.hadis); }
  });
  document.querySelectorAll('[data-koleksi]').forEach(b => b.addEventListener('click', () => {
    if (!state.index || b.dataset.koleksi === state.key) return;
    state.key = b.dataset.koleksi; state.book = ''; setup();
  }));
  $('#hadits-book').addEventListener('change', e => { state.book = e.target.value; refresh(); });
  $('#hadits-form').addEventListener('submit', e => { e.preventDefault(); $('#hadits-search').blur(); if (state.index) refresh(); });
  $('#hadits-search').addEventListener('input', e => { if (!e.target.value && state.index) refresh(); });
  $('#hadits-cancel').addEventListener('click', () => { cancel(); $('#hadits-status').textContent = 'Pencarian dibatalkan.'; });
  $('#hadits-more').addEventListener('click', async e => {
    const button = e.currentTarget, job = state.job;
    button.disabled = true;
    try { await showMore(job); } catch (_) { toast('Kitab berikutnya belum dapat dimuat.'); }
    button.disabled = false;
  });
  $('#hadis-back').addEventListener('click', () => history.back());
  $('#hadis-prev').addEventListener('click', () => move(-1));
  $('#hadis-next').addEventListener('click', () => move(1));
  $('#hadis-down').addEventListener('click', () => { state.size = Math.max(14, state.size - 1); style(); });
  $('#hadis-up').addEventListener('click', () => { state.size = Math.min(30, state.size + 1); style(); });
  $('#hadis-justify').addEventListener('click', () => { state.justify = !state.justify; style(); });
  $('#hadis-copy').addEventListener('click', async () => {
    const { title, book, row } = state.current;
    const text = [title.replace(' •', ''), book && 'Kitab: ' + book, row[2] && '\nTerjemahan Indonesia:\n' + row[2].trim(), row[3] && '\nEnglish translation:\n' + row[3].trim(), '\n— Ruang Ilmu'].filter(Boolean).join('\n');
    try { await navigator.clipboard.writeText(text); toast('Hadis disalin.'); } catch (_) { toast('Tidak dapat menyalin.'); }
  });
  window.addEventListener('popstate', e => {
    if (e.state?.riQuran) return;
    if (e.state?.riPage === 'hadis') render(e.state.riKey, e.state.riId, e.state.riScroll || 0);
    else if (e.state?.riPage === 'hadith') requestAnimationFrame(() => window.scrollTo({ top: state.scroll, behavior: 'instant' }));
  });
})();
