// Kontrol baca bersama (perataan, A-, A+). Satu pilihan berlaku di semua halaman baca.
(() => {
  'use strict';
  // Panjang empat garis ikon: [x awal, x akhir].
  const F = [3, 21];
  const ALIGNS = {
    left: ['Rata kiri', [F, [3, 15], F, [3, 15]]],
    center: ['Tengah', [F, [6, 18], F, [6, 18]]],
    right: ['Rata kanan', [F, [9, 21], F, [9, 21]]],
    justify: ['Justify', [F, F, F, F]]
  };
  const icon = k => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ALIGNS[k][1].map(([a, b], i) => `<path d="M${a} ${5 + i * 4.7}H${b}"/>`).join('')}</svg>`;
  const clamp = n => Math.min(30, Math.max(14, n));
  const boxes = [...document.querySelectorAll('[data-reader-tools]')];
  let size = 17, align = 'left';

  boxes.forEach(box => {
    box.innerHTML = '<div class="quran-size-controls"><button type="button" class="rt-align" aria-haspopup="menu" aria-expanded="false"></button><button type="button" data-rt-size="-1" aria-label="Perkecil teks">A-</button><button type="button" data-rt-size="1" aria-label="Perbesar teks">A+</button></div>'
      + `<div class="reader-menu" role="menu" hidden>${Object.keys(ALIGNS).map(k => `<button type="button" role="menuitemradio" data-rt-align="${k}">${icon(k)}<span>${ALIGNS[k][0]}</span><b aria-hidden="true">✓</b></button>`).join('')}</div>`;
  });
  function apply() {
    const root = document.documentElement.style;
    root.setProperty('--read-size', size + 'px');
    root.setProperty('--read-align', align);
    document.querySelectorAll('.rt-align').forEach(b => { b.innerHTML = icon(align); b.setAttribute('aria-label', 'Perataan teks: ' + ALIGNS[align][0]); });
    document.querySelectorAll('[data-rt-align]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.rtAlign === align)));
  }
  function closeMenus() {
    boxes.forEach(box => { box.querySelector('.reader-menu').hidden = true; box.querySelector('.rt-align').setAttribute('aria-expanded', 'false'); });
  }
  const save = (key, value) => window.RIStore.write(key, value).catch(e => console.error(e));
  async function load() {
    try {
      // Pilihan lama (khusus Al-Qur'an) dipakai bila belum ada pilihan bersama.
      const s = await window.RIStore.read('readSize') ?? await window.RIStore.read('quranFontSize');
      const a = await window.RIStore.read('readAlign') ?? await window.RIStore.read('quranAlign');
      if (Number.isFinite(s)) size = clamp(s);
      if (ALIGNS[a]) align = a;
    } catch (e) { console.error(e); }
    apply();
  }
  boxes.forEach(box => box.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.rtSize) { closeMenus(); size = clamp(size + Number(b.dataset.rtSize)); save('readSize', size); apply(); }
    else if (b.dataset.rtAlign) { align = b.dataset.rtAlign; save('readAlign', align); apply(); closeMenus(); box.querySelector('.rt-align').focus(); }
    else { const menu = box.querySelector('.reader-menu'), show = menu.hidden; closeMenus(); menu.hidden = !show; b.setAttribute('aria-expanded', String(show)); }
  }));
  document.addEventListener('pointerdown', e => { if (!e.target.closest('[data-reader-tools]')) closeMenus(); }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenus(); });
  window.addEventListener('popstate', closeMenus);

  // Paragraf yang sebagian besar huruf Arab tetap kanan-ke-kiri.
  const mark = root => root.querySelectorAll('p,li,blockquote,div').forEach(el => {
    const t = el.textContent, arab = (t.match(/[\u0600-\u06FF]/g) || []).length;
    if (arab > 8 && arab > (t.match(/[A-Za-z]/g) || []).length) el.dir = 'rtl';
  });
  ['tafsir-content', 'artikel-content', 'kisah-article'].forEach(id => {
    const el = document.getElementById(id);
    new MutationObserver(() => mark(el)).observe(el, { childList: true });
  });

  window.RIReader = { load, settings: () => [{ key: 'readSize', value: size }, { key: 'readAlign', value: align }] };
  apply();
  load();
})();
