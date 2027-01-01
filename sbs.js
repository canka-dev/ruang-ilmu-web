// Sehari Bersama Sunnah. Aturan mengikuti SunnahScreen.java, dengan level per hari yang tidak berubah surut.
(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const box = () => $('#sbs-body');
  const NAMES = ['Easy', 'Normal', 'Expert'];
  const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = v => esc(v).replace(/^# (.*)$/gm, '<strong>$1</strong>').replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>');
  let data, S, timer, view = '';

  const blank = () => ({ level: 0, days: {}, gender: '', start: '', firstReward: '', rewarded: '', welcome: false, intro: false });
  // Hari SBS berganti pukul 04.00 waktu perangkat.
  const today = () => { const d = new Date(); if (d.getHours() < 4) d.setDate(d.getDate() - 1); d.setHours(12, 0, 0, 0); return d; };
  const pad = n => String(n).padStart(2, '0');
  const key = d => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
  const plus = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };

  // Hari tanpa catatan memakai level terakhir yang tercatat sebelum tanggal itu.
  function levelFor(date) {
    if (S.days[date]) return S.days[date].l;
    const keys = Object.keys(S.days).sort();
    const before = keys.filter(k => k < date).pop() || keys[0];
    return before ? S.days[before].l : S.level;
  }
  function tasksFor(level, day) {
    const w = data.weekly, weekday = day.getDay(), ids = Object.values(w);
    const due = id => !ids.includes(id) || (S.gender === 'male' ? id === w.jumat && weekday === 5
      : id === w.puasa ? weekday === 1 || weekday === 4 : (id === w.selawat || id === w.doa) && weekday === 5);
    return data.orders[level].filter(due).map(id => data.tasks.find(t => t.id === id));
  }
  function points(task, level) {
    const w = data.weekly, base = level + 2;
    const weight = task.id === w.jumat ? 1 : task.id === w.puasa ? 0.3 : task.id === w.selawat || task.id === w.doa ? 0.2 : 0;
    return weight ? Math.round(weight * base * 10) : base;
  }
  // Angka hari ini, dipakai halaman SBS dan panel Akses Cepat.
  function progress(day, level = S.level) {
    const done = new Set(S.days[key(day)]?.c), tasks = tasksFor(level, day);
    const count = tasks.filter(t => done.has(t.id)).length, percent = tasks.length ? Math.floor(count * 100 / tasks.length) : 0;
    return { done, tasks, count, percent };
  }
  function monthPoints() {
    const now = today();
    let earned = 0, max = 0;
    for (let n = 1; n <= now.getDate(); n++) {
      const day = new Date(now.getFullYear(), now.getMonth(), n, 12), date = key(day);
      if (S.start && date < S.start) continue;
      const level = levelFor(date), done = new Set(S.days[date]?.c);
      for (const task of tasksFor(level, day)) { const p = points(task, level); max += p; if (done.has(task.id)) earned += p; }
    }
    return [earned, max];
  }

  const button = (act, label, cls = 'primary-button') => `<button type="button" class="${cls}" data-sbs="${act}">${label}</button>`;
  const panel = html => { box().innerHTML = `<article class="card sbs-panel">${html}</article>`; };

  function render() {
    if (!S.gender) {
      if (!S.welcome) return panel(`<p>${fmt(data.text.welcome)}</p>${button('welcome', 'Pilih gender')}`);
      return panel(`<h2>Pilih gender SBS</h2><p>${fmt(data.text.gender)}</p>${button('female', 'Perempuan')} ${button('male', 'Laki-laki')}`);
    }
    if (!S.intro) return panel(`<img class="sbs-intro" src="./assets/sbs/intro.webp" alt="Checklist amalan harian: daftar tugas Easy, Normal, dan Expert">${button('back', 'Kembali', 'quran-back')} ${button('intro', 'Lanjut')}`);
    if (view === 'reset') return panel(`<h2>Reset progres SBS?</h2><p>${fmt(data.text.reset)}</p>${button('cancel', 'BATAL', 'quran-back')} ${button('reset', 'RESET')}`);

    const day = today(), date = key(day), record = S.days[date];
    const locked = !!record?.c.length && record.l !== S.level;
    const { done, tasks, count, percent } = progress(day);
    const [earned, max] = monthPoints();
    box().innerHTML = `<p class="muted">${esc(data.text.note)}</p>
      <p><strong>Hari ke-${day.getDate()} • ${day.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</strong></p>
      <div class="sbs-levels">${NAMES.map((n, i) => `<button type="button" data-sbs="level" data-level="${i}" aria-pressed="${i === S.level}">${n}</button>`).join('')}</div>
      <div class="sbs-summary"><article class="card"><small>Progress hari ini</small><strong id="sbs-count">${count} / ${tasks.length} • ${percent}%</strong><progress max="100" value="${percent}"></progress></article>
      <article class="card"><small>Poin bulan ini</small><strong id="sbs-points">${earned} pt</strong><small>dari ${max} pt maks.</small></article></div>
      ${locked ? `<p class="muted" role="status">Hari ini sudah dicentang di level ${NAMES[record.l]}. Level ${NAMES[S.level]} bisa dicentang mulai besok.</p>` : ''}
      ${tasks.map(t => `<label class="card sbs-task${locked ? ' locked' : ''}"><input type="checkbox" data-task="${esc(t.id)}"${done.has(t.id) ? ' checked' : ''}${locked ? ' disabled' : ''}><span><strong>${esc(t.title)}</strong><span>${esc(t.detail)}</span><small>${esc(t.source)}</small></span></label>`).join('')}
      ${button('ask-reset', 'Reset progres SBS', 'quran-back')}`;
  }

  function untilNextDay() {
    const now = new Date(), next = new Date(now);
    next.setHours(4, 0, 0, 0);
    if (next <= now) next.setDate(next.getDate() + 1);
    return next - now + 500;
  }
  function schedule() { clearTimeout(timer); timer = setTimeout(show, untilNextDay()); }
  async function show() {
    if (!$('#sbs-page').classList.contains('active')) return;
    try {
      if (!data) { const r = await fetch('./assets/sbs/tasks.json'); if (!r.ok) throw new Error('HTTP ' + r.status); data = await r.json(); }
      S = { ...blank(), ...await window.RIStore.read('sbs') };
      view = ''; render(); schedule();
    } catch (e) {
      console.error(e);
      box().innerHTML = '<p class="muted" role="alert">SBS belum dapat dimuat. Coba muat ulang halaman; progres tersimpan tidak diubah.</p>';
    }
  }

  // Data dibaca ulang sebelum setiap perubahan, supaya tab lain atau Restore tidak tertimpa.
  let queue = Promise.resolve();
  function change(fn) {
    queue = queue.then(async () => {
      const next = { ...blank(), ...await window.RIStore.read('sbs') };
      S = next; fn(next);
      await window.RIStore.write('sbs', next);
      render();
    }).catch(e => { console.error(e); box().insertAdjacentHTML('afterbegin', '<p role="alert">Perubahan tidak dapat disimpan.</p>'); });
  }

  function chooseGender(gender) {
    change(s => {
      const day = today(), date = key(day);
      s.gender = gender;
      if (!s.start) {
        s.start = date;
        const first = new Date(day.getFullYear(), day.getMonth() + (day.getDate() > 1 ? 1 : 0), 1);
        s.firstReward = key(first).slice(0, 6);
      }
      s.days[date] ||= { l: s.level, c: [] };
    });
  }
  function chooseLevel(level) {
    change(s => {
      const day = today(), date = key(day), next = key(plus(day, 1));
      s.level = level;
      // Hari yang sudah dicentang tidak berubah; pilihan baru dicatat untuk besok.
      if (s.days[date]?.c.length) s.days[next] = { l: level, c: [] };
      else { s.days[date] = { l: level, c: [] }; if (s.days[next] && !s.days[next].c.length) delete s.days[next]; }
    });
  }

  $('#sbs-body').addEventListener('change', e => {
    const id = e.target.dataset.task;
    if (!id) return;
    const checked = e.target.checked, shown = key(today());
    change(s => {
      const date = key(today());
      if (date !== shown) return;
      const record = s.days[date] ||= { l: s.level, c: [] };
      if (!record.c.length) record.l = s.level; // level dicatat saat centang pertama
      if (record.l !== s.level) return;
      record.c = record.c.filter(x => x !== id).concat(checked ? id : []);
      if (!record.c.length) record.l = s.level;
    });
  });
  $('#sbs-body').addEventListener('click', e => {
    const b = e.target.closest('[data-sbs]');
    if (!b) return;
    const act = b.dataset.sbs;
    if (act === 'welcome') change(s => { s.welcome = true; });
    else if (act === 'female' || act === 'male') chooseGender(act);
    else if (act === 'intro') change(s => { s.intro = true; });
    else if (act === 'back') change(s => { s.gender = ''; });
    else if (act === 'level') chooseLevel(+b.dataset.level);
    else if (act === 'ask-reset') { view = 'reset'; render(); window.scrollTo(0, 0); }
    else if (act === 'cancel') { view = ''; render(); }
    else if (act === 'reset') { view = ''; change(s => Object.assign(s, { level: 0, days: {}, gender: '', start: '', firstReward: '' })); }
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && view !== 'reset') show(); });

  const isDate = k => /^\d{8}$/.test(k);
  const isLevel = l => l === 0 || l === 1 || l === 2;
  const first = (a, b) => [a, b].filter(Boolean).sort()[0] || '';
  // Level di Beranda: hari yang sudah dicentang memakai level terkuncinya, bukan level yang sedang dilihat.
  const shownLevel = () => { const record = S.days[key(today())]; return record?.c.length ? record.l : S.level; };
  // Panel Akses Cepat (desktop). Hanya membaca data tersimpan.
  function homePanel() {
    const panel = $('#home-sbs'), started = !!S.gender && S.intro;
    $('#home-sbs-start').hidden = started;
    $('#home-sbs-today').hidden = !started;
    panel.hidden = false;
    if (!started) return;
    const day = today(), level = shownLevel();
    const { tasks, count, percent } = progress(day, level);
    $('#home-sbs-progress').value = percent;
    $('#home-sbs-count').textContent = `${count} / ${tasks.length} • ${percent}%`;
    $('#home-sbs-level').textContent = `Level ${NAMES[level]}`;
  }
  // Bar di kartu Beranda: satu ruas per tugas hari ini.
  let homeTimer;
  async function homeBar() {
    clearTimeout(homeTimer);
    homeTimer = setTimeout(homeBar, untilNextDay());
    const bar = $('#home-sbs-bar');
    try {
      if (!data) data = await (await fetch('./assets/sbs/tasks.json')).json();
      await queue; // centang terakhir selesai disimpan dulu
      const saved = { ...blank(), ...await window.RIStore.read('sbs') };
      S = saved;
      const day = today(), done = new Set(S.days[key(day)]?.c), weekly = Object.values(data.weekly);
      const list = tasksFor(shownLevel(), day).filter(t => S.gender || !weekly.includes(t.id));
      bar.innerHTML = list.map(t => done.has(t.id) ? '<i class="on"></i>' : '<i></i>').join('');
      homePanel();
    } catch (e) { console.error(e); bar.innerHTML = ''; }
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) homeBar(); });
  document.addEventListener('click', e => { if (e.target.closest('[data-page="home"]')) homeBar(); });
  window.addEventListener('popstate', () => homeBar());
  window.addEventListener('load', () => homeBar());

  $('#home-sbs').addEventListener('click', () => {
    // Beranda pertama belum punya state; tanpa ini Back tidak kembali ke Beranda.
    if (!history.state?.riPage) history.replaceState({ ...history.state, riPage: 'home' }, '');
    window.RINavigate('sbs');
  });

  window.RISBS = {
    homeBar,
    show,
    // Isi backup: progres saja, tanpa gender dan tanpa status layar sambutan.
    export: s => s && Object.keys(s.days || {}).length ? { level: s.level, start: s.start, firstReward: s.firstReward, rewarded: s.rewarded, days: s.days } : undefined,
    parse(p) {
      if (p === undefined) return undefined;
      if (!p || typeof p.days !== 'object' || !p.days) throw new Error('Isi backup SBS rusak');
      const days = {};
      for (const [k, v] of Object.entries(p.days)) if (isDate(k) && isLevel(v?.l) && Array.isArray(v.c)) days[k] = { l: v.l, c: v.c.filter(x => typeof x === 'string') };
      const str = (v, n) => typeof v === 'string' && new RegExp(`^\\d{${n}}$`).test(v) ? v : '';
      return { level: isLevel(p.level) ? p.level : 0, start: str(p.start, 8), firstReward: str(p.firstReward, 6), rewarded: str(p.rewarded, 6), days };
    },
    // Restore: tanggal di file diganti, tanggal lain tetap, bulan reward terakhir yang paling baru.
    merge(local, file) {
      const s = { ...blank(), ...local };
      return { ...s, level: file.level, days: { ...s.days, ...file.days }, start: first(s.start, file.start), firstReward: first(s.firstReward, file.firstReward), rewarded: [s.rewarded, file.rewarded].sort().pop() };
    }
  };
})();
