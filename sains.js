// Sains, Kisah Lainnya, dan Renungan (hanya baca). Isi berasal dari assets/sains/kajian.json.
(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const DATA_URL = './assets/sains/kajian.json', IMG = './assets/sains/img/', MEDIA = 'ruang-ilmu-sains-media';
  const LABEL = { sains: 'Sains', kisahLainnya: 'Kisah Lainnya', renungan: 'Renungan' };
  const state = { data: null, surahs: [], restore: null, current: null, token: 0 };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const all = () => !state.data ? [] : Object.keys(LABEL).flatMap(g => (state.data[g] || []).map(a => ({...a, group: g})));
  const find = id => all().find(a => String(a.id) === String(id));
  const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('show'); setTimeout(() => t.classList.remove('show'), 2400); };

  async function load() {
    try {
      const [r, s] = await Promise.all([fetch(DATA_URL), fetch('./assets/quran/index.json')]);
      if (!r.ok || !s.ok) throw new Error('HTTP ' + r.status);
      const data = await r.json();
      if (data.format !== 'RuangIlmuWebSains') throw new Error('Format kajian tidak dikenal');
      state.data = data; state.surahs = await s.json();
      prune();
    } catch (e) {
      console.error('Sains:', e);
      if (!state.data) throw e;
    }
  }
  // Hapus gambar tersimpan yang sudah tidak dipakai kajian mana pun.
  async function prune() {
    if (!window.caches) return;
    const used = new Set(all().flatMap(a => [...a.images, ...[...(a.body + a.bodyEn).matchAll(/\(([0-9a-f]{16}\.jpg)\)/g)].map(m => m[1])]));
    const cache = await caches.open(MEDIA);
    for (const req of await cache.keys()) if (!used.has(req.url.split('/').pop())) await cache.delete(req);
  }

  const listStatus = a => /^\s*hipotesis\s*$/i.test(a.status || '') ? '' : a.status || '';
  const item = (a, note) => `<button type="button" class="tafsir-surah-item" data-artikel="${a.id}"><span><strong>${esc(a.title)}</strong>${note ? `<small>${esc(note)}</small>` : ''}</span></button>`;
  const readIds = async () => { try { return await window.RIBaca.ids(); } catch (e) { console.error(e); return new Set(); } };
  const row = (a, note, read) => {
    const done = read.has(String(a.id)), label = done ? 'Tandai belum dibaca' : 'Tandai sudah dibaca';
    return `<div class="kisah-row">${item(a, note)}<button type="button" class="kisah-status-button ${done ? 'is-read' : ''}" data-artikel-toggle="${a.id}" aria-label="${label}" title="${label}">${done ? '✓' : '○'}</button></div>`;
  };
  const categoryOf = a => a.category || 'Belum dikategorikan';
  // Blok Pandangan Penulis (seperti APK): hanya di halaman utama; pilihan sembunyikan tersimpan di 'sainsIntroHidden'.
  async function introHidden() { try { return !!await window.RIStore.read('sainsIntroHidden'); } catch (e) { console.error(e); return false; } }
  function showIntro(hidden) {
    $('#sains-intro-panels').hidden = hidden;
    const button = $('#sains-intro-toggle');
    button.textContent = hidden ? 'Tampilkan' : 'Sembunyikan';
    button.setAttribute('aria-expanded', String(!hidden));
  }
  async function renderSains() {
    const box = $('#sains-list');
    if (!state.data) return;
    const read = await readIds(), hidden = await introHidden();
    const rows = state.data.sains;
    const category = history.state?.riPage === 'science' ? history.state.riKategori : null;
    const term = category ? '' : $('#sains-search').value.trim().toLocaleLowerCase('id');
    $('.sains-search-wrap').hidden = !!category;
    showIntro(hidden);
    $('#sains-intro').hidden = !!category || !!term;
    const count = items => `${items.filter(a => read.has(String(a.id))).length}/${items.length}`;
    if (category) {
      const items = rows.filter(a => categoryOf(a) === category);
      box.innerHTML = `<button type="button" class="quran-back" data-sains-back>← Sains</button><h2 class="sains-category-title">${esc(category)}</h2>` + items.map(a => row(a, listStatus(a), read)).join('');
    } else if (term) {
      const hits = rows.filter(a => (a.title + ' ' + a.body).toLocaleLowerCase('id').includes(term));
      box.innerHTML = hits.length ? hits.map(a => row(a, a.category, read)).join('') : '<p class="muted">Judul tidak ditemukan.</p>';
    } else {
      const folders = new Map();
      rows.forEach(a => { const k = categoryOf(a); if (!folders.has(k)) folders.set(k, []); folders.get(k).push(a); });
      box.innerHTML = [...folders].map(([name, items], i) => `<button type="button" class="kisah-item" data-kategori="${esc(name)}"><span class="kisah-item-number">${i + 1}</span><span class="kisah-item-copy"><strong>${esc(name)}</strong><small>${count(items)}</small></span><span class="kisah-folder-chevron" aria-hidden="true">›</span></button>`).join('');
    }
    // Back: kembali ke posisi gulir semula setelah daftar digambar.
    if (state.restore !== null && $('#sains-page').classList.contains('active')) { window.scrollTo({ top: state.restore, behavior: 'instant' }); state.restore = null; }
  }
  // Posisi gulir disimpan di entri riwayat sebelum pindah dari daftar Sains.
  const keepScroll = () => { if (history.state?.riPage === 'science') history.replaceState({ ...history.state, riScroll: window.scrollY }, ''); };
  async function renderCerita() {
    const box = $('#cerita-lain');
    if (!state.data) return;
    const term = $('#kisah-search').value.trim().toLocaleLowerCase('id');
    const read = await readIds();
    const folder = history.state?.riCerita;
    box.innerHTML = ['kisahLainnya', 'renungan'].filter(g => term || folder === g).map(g => {
      const rows = (state.data[g] || []).filter(a => !term || (a.title + ' ' + a.body).toLocaleLowerCase('id').includes(term));
      return rows.length ? `<h2>${LABEL[g]}</h2><div class="tafsir-surah-list">${rows.map(a => row(a, listStatus(a), read)).join('')}</div>` : '';
    }).join('');
    document.querySelectorAll('[data-cerita-count]').forEach(el => { const rows = state.data[el.dataset.ceritaCount] || []; el.textContent = `${rows.filter(a => read.has(String(a.id))).length}/${rows.length}`; });
  }
  async function showList(render, box) {
    await render();
    try { await load(); await render(); }
    catch (_) { box.innerHTML = '<p class="muted" role="alert">Kajian belum dapat dimuat. Buka sekali saat online, lalu coba lagi.</p>'; }
  }

  // Format teks mengikuti pembaca di APK.
  function inline(text) {
    const links = [];
    const keep = (url, label) => `\u0000${links.push(`<a href="${esc(url.startsWith('www.') ? 'https://' + url : url)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`) - 1}\u0000`;
    let s = String(text)
      .replace(/\[([^\]]+)\]\(((?:https?:\/\/|www\.)[^\s)]+)\)/g, (_, l, u) => keep(u, l))
      .replace(/(?:https?:\/\/|www\.)[^\s<>()]*[^\s<>().,;:!?*_"'\]]/g, u => keep(u, u))
      .replace(/<br\s*\/?>/gi, '\u0001');
    s = esc(s).replace(/\*{4,}/g, '**').replace(/\*\*\*([^*]+)\*\*\*/g, '<strong><em>$1</em></strong>')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/__(.+?)__/g, '<strong>$1</strong>')
      .replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, '$1<em>$2</em>').replace(/(^|[^\w])_([^_]+)_(?!\w)/g, '$1<em>$2</em>')
      .replace(/~~(.+?)~~/g, '$1').replace(/`([^`]+)`/g, '$1');
    return s.replace(/\u0001/g, '<br>').replace(/\u0000(\d+)\u0000/g, (_, i) => links[i]);
  }
  const img = (name, alt) => `<img src="${IMG}${esc(name)}" alt="${esc(alt || 'Gambar kajian')}">`;
  const isRow = l => l.startsWith('|') && l.endsWith('|') && l.length > 2;
  const cells = l => l.slice(1, -1).split(/(?<!\\)\|/).map(c => c.replace(/\\\|/g, '|').trim());
  function markdown(md) {
    const lines = String(md).replace(/\r\n?/g, '\n').split('\n').map(l => l.trim());
    let out = '';
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i]; let m;
      if (!line) continue;
      if ((m = line.match(/^!\[(.*?)\]\((.+)\)$/))) out += img(m[2], m[1]);
      else if (isRow(line) && isRow(lines[i + 1] || '') && cells(lines[i + 1]).every(c => /^:?-{3,}:?$/.test(c))) {
        const rows = [cells(line)];
        for (i += 2; isRow(lines[i] || ''); i++) rows.push(cells(lines[i]));
        i--;
        out += '<div class="sains-table"><table>' + rows.map((r, n) => '<tr>' + r.map(c => n ? `<td dir="auto">${inline(c)}</td>` : `<th dir="auto">${inline(c)}</th>`).join('') + '</tr>').join('') + '</table></div>';
      } else if (line.startsWith('>')) {
        const quote = [];
        for (; (lines[i] || '').startsWith('>'); i++) quote.push(lines[i].replace(/^>\s?/, ''));
        i--;
        out += '<blockquote dir="auto">' + quote.map(inline).join('<br>') + '</blockquote>';
      } else if ((m = line.match(/^(#{1,6})\s+(.*)$/))) out += `<h${m[1].length <= 2 ? 3 : 4} dir="auto">${inline(m[2].trim())}</h${m[1].length <= 2 ? 3 : 4}>`;
      else if (/^([-*_])\1{2,}$/.test(line)) out += '<hr>';
      else if ((m = line.match(/^(?:[-*+]|[•●▪◦‣⁃])\s+(.*)$/))) out += `<p class="sains-li" dir="auto">•&nbsp; ${inline(m[1])}</p>`;
      else if ((m = line.match(/^(\d+)[.)]\s+(.*)$/))) out += `<p class="sains-li" dir="auto">${m[1]}.&nbsp; ${inline(m[2])}</p>`;
      else out += `<p dir="auto">${inline(line)}</p>`;
    }
    return out;
  }

  function verseLabel([surah, start, end]) {
    const name = state.surahs.find(s => s.number === surah)?.name || 'Surah ' + surah;
    return `QS ${name} ${surah}:${start}${end > start ? '–' + end : ''}`;
  }
  async function refreshBookmark() {
    const a = state.current, b = $('#artikel-bookmark');
    const saved = await window.RIBookmarks.isSaved('sains', String(a.id));
    b.textContent = saved ? '★ Tersimpan di Bookmark' : '☆ Simpan ke Bookmark';
    b.classList.toggle('saved', saved);
  }
  async function render(id, scroll = 0) {
    const token = ++state.token;
    window.RICerita?.stop();
    window.RIBaca?.stop();
    if (!state.data) { try { await load(); } catch (_) {} }
    if (token !== state.token) return;
    const a = find(id);
    state.current = a || null;
    $('#artikel-title').textContent = a ? a.title : 'Kajian ini sudah tidak tersedia';
    $('#artikel-meta').textContent = a ? [LABEL[a.group], a.category, a.status].filter(Boolean).join(' · ') : '';
    $('#artikel-bookmark').hidden = !a;
    const box = $('#artikel-content');
    if (!a) { box.innerHTML = ''; box.sourceHtml = ''; return; }
    const html = markdown(a.body)
      + (a.bodyEn ? '<h3>Penjelasan English</h3>' + markdown(a.bodyEn) : '')
      + (a.refs ? `<p class="sains-refs">Referensi: ${inline(a.refs)}</p>` : '')
      + (a.hadiths.length ? '<h3>Hadis terkait</h3><div class="sains-verses">' + a.hadiths.map(h => `<button type="button" data-koleksi-ref="${esc(h.collection)}" data-nomor="${esc(h.number)}">${esc([h.collection + (h.number ? ' no. ' + window.RIHadits.number(h.number) : ''), h.title.trim()].filter(Boolean).join(' · '))} ›</button>`).join('') + '</div>' : '')
      + (a.images.length ? '<h3>Gambar / ilustrasi</h3>' + a.images.map(n => img(n)).join('') : '')
      + (a.verses.length ? '<h3>Referensi ayat</h3><div class="sains-verses">' + a.verses.map(v => `<button type="button" data-ayat="${v[0]}:${v[1]}">${esc(verseLabel(v))} ›</button>`).join('') + '</div>' : '');
    // Saat kembali dari ayat, isi yang sama tidak digambar ulang agar posisi baca tetap.
    if (box.sourceHtml !== html) {
      box.sourceHtml = html; box.innerHTML = html;
      box.querySelectorAll('img').forEach(el => el.addEventListener('error', () => { const p = document.createElement('p'); p.className = 'muted'; p.textContent = 'Gambar belum tersimpan di perangkat. Buka kajian ini saat online.'; el.replaceWith(p); }));
    }
    document.querySelectorAll('.nav-link').forEach(b => b.classList.toggle('active', b.dataset.page === (a.group === 'sains' ? 'science' : 'story')));
    window.scrollTo({ top: scroll, behavior: 'instant' });
    if (a.group !== 'sains') window.RICerita?.track('artikel', a.id, a.title, box);
    window.RIBaca?.start(a.id, box, { sains: 'Kajian', renungan: 'Renungan' }[a.group] || 'Kisah');
    refreshBookmark().catch(console.error);
  }
  async function open(id) {
    try { await load(); } catch (_) {}
    if (!find(id)) { toast('Kajian ini sudah tidak tersedia.'); return; }
    history.pushState({ riPage: 'artikel', riId: String(id) }, '', '#artikel/' + encodeURIComponent(id));
    window.RINavigate('artikel');
    await render(id);
  }
  function fromList(e) {
    const button = e.target.closest('[data-artikel]');
    if (!button) return;
    keepScroll();
    open(button.dataset.artikel);
  }

  // Kartu Kajian Sains Pilihan di Beranda desktop.
  const desktop = matchMedia('(min-width:701px)');
  let pick = null, homeScroll = 0;
  const excerpt = body => {
    const line = String(body).split(/\r?\n/).map(t => t.trim()).find(t => t.length > 40 && !/[\u0600-\u06FF]/.test(t) && !/^(#|!|\||>|-{3})/.test(t) && !/^\W*status\b/i.test(t) && (t.match(/[āīūḍṣṭẓḥ]/gi) || []).length < 3) || '';
    const plain = line.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/<[^>]+>|[*_`]/g, '');
    return plain.length > 170 ? plain.slice(0, 170).replace(/\s+\S*$/, '') + '…' : plain;
  };
  const picture = a => a.images[0] || String(a.body).match(/\(([0-9a-f]{16}\.jpg)\)/)?.[1];
  async function showPick(next) {
    if (!desktop.matches || (pick && !next)) return;
    try { await load(); } catch (_) { return; }
    const rows = state.data.sains.filter(a => picture(a) && !/teori penulis/i.test(a.category));
    if (!rows.length) return;
    const id = window.RIDeck('kajian', rows.map(a => String(a.id)), next);
    pick = rows.find(a => String(a.id) === id);
    const img = $('#home-kajian-img');
    img.hidden = false;
    img.src = IMG + picture(pick);
    $('#home-kajian-title').textContent = pick.title;
    $('#home-kajian-category').textContent = pick.category || '';
    $('#home-kajian-status').textContent = listStatus(pick);
    $('#home-kajian-status').hidden = !listStatus(pick);
    $('#home-kajian-text').textContent = excerpt(pick.body);
    $('#home-kajian').hidden = false;
  }
  function openPick() {
    if (!pick) return;
    homeScroll = window.scrollY;
    history.replaceState({ riPage: 'home' }, '', location.pathname + location.search);
    open(pick.id);
  }
  $('#home-kajian-img').addEventListener('error', e => { e.target.hidden = true; });
  $('#home-kajian').addEventListener('click', openPick);
  $('#home-kajian').addEventListener('keydown', e => { if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openPick(); } });
  $('#random-kajian').addEventListener('click', e => { e.stopPropagation(); showPick(true); });
  window.addEventListener('popstate', e => { if (e.state?.riPage === 'home') requestAnimationFrame(() => window.scrollTo({ top: homeScroll, behavior: 'instant' })); });
  desktop.addEventListener('change', () => showPick());
  showPick();

  window.RISains = {
    // Kajian sains yang mereferensikan satu ayat.
    byVerse: async (surah, verse) => {
      if (!state.data) await load();
      return state.data.sains.filter(a => a.verses.some(([s, from, to = from]) => s === surah && verse >= from && verse <= to)).map(a => ({ id: a.id, title: a.title }));
    },
    open,
    title: id => find(id)?.title,
    async list() { await showList(renderSains, $('#sains-list')); },
    async cerita() { await showList(renderCerita, $('#cerita-lain')); }
  };
  async function listClick(e, render) {
    const toggle = e.target.closest('[data-artikel-toggle]');
    if (!toggle) return fromList(e);
    try { await window.RIBaca.toggle(toggle.dataset.artikelToggle); await render(); }
    catch (err) { console.error(err); toast('Penanda tidak dapat disimpan.'); }
  }
  $('#sains-list').addEventListener('click', e => {
    if (e.target.closest('[data-sains-back]')) { history.back(); return; }
    const folder = e.target.closest('[data-kategori]');
    if (!folder) return listClick(e, renderSains);
    keepScroll();
    history.pushState({ riPage: 'science', riKategori: folder.dataset.kategori }, '', '#science');
    renderSains().then(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  });
  $('#cerita-lain').addEventListener('click', e => listClick(e, renderCerita));
  $('#sains-intro-toggle').addEventListener('click', async () => {
    const hidden = !$('#sains-intro-panels').hidden;
    showIntro(hidden);
    try { await window.RIStore.write('sainsIntroHidden', hidden); }
    catch (e) { console.error(e); toast('Pilihan tidak dapat disimpan.'); }
  });
  $('#sains-search').addEventListener('input', renderSains);
  $('#artikel-back').addEventListener('click', () => history.back());
  $('#artikel-content').addEventListener('click', e => {
    const hadith = e.target.closest('[data-nomor]');
    if (hadith) { window.RIHadits.openRef(hadith.dataset.koleksiRef, hadith.dataset.nomor); return; }
    const verse = e.target.closest('[data-ayat]');
    if (!verse) return;
    // Simpan posisi artikel; ayat dibuka tanpa mengubah Lanjut baca.
    history.replaceState({ ...history.state, riScroll: window.scrollY }, '');
    window.RIQuran.openBookmark(verse.dataset.ayat);
  });
  $('#artikel-bookmark').addEventListener('click', async () => {
    const a = state.current; if (!a) return;
    try {
      if (await window.RIBookmarks.isSaved('sains', String(a.id))) { await window.RIBookmarks.remove('sains', String(a.id)); toast('Bookmark dihapus.'); }
      else { await window.RIBookmarks.save('sains', String(a.id), `${LABEL[a.group]} • ${a.title}`); toast('Disimpan ke Bookmark.'); }
      await refreshBookmark();
    } catch (e) { console.error(e); toast('Bookmark tidak dapat disimpan.'); }
  });
  window.addEventListener('popstate', e => {
    if (e.state?.riQuran) return;
    if (e.state?.riPage === 'artikel') render(e.state.riId, e.state.riScroll || 0);
    else if (e.state?.riPage === 'science') state.restore = e.state.riScroll || 0;
  });
})();
