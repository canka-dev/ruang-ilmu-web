// Splash "Malam Lentera" dan intro, meniru IntroScreen.java.
// Otomatis hanya di layar HP; di desktop hanya lewat "Lihat intro lagi".
(() => {
  'use strict';
  const LINES = ["بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ", "Ruang Ilmu", "Perpustakaan Islam untuk memahami, bukan sekadar membaca.", "Gratis · Tanpa iklan · Tanpa login<br>Bisa dibaca offline setelah pernah dibuka", "Arti Al-Qur'an, hadits, dan tafsir, ditambah kajian sains, sunnah harian, dan arti bacaan sholat.", "Aplikasi ini bukan untuk murotal atau tilawah, dan bukan pengganti guru atau ulama."];
  const DELAYS = [300, 1800, 3300, 4800, 6300, 8000], TOTAL = 12000;
  const store = (s, k, v) => { try { return v === undefined ? s().getItem(k) : s().setItem(k, v); } catch (_) { return null; } };
  const local = () => localStorage, session = () => sessionStorage;
  let layer, timer, wait, manual = false;

  const STARS = [[40,60,2,1,0],[90,130,3,.8,.3],[300,90,2,.9,.6],[340,170,3,.7,.1],[160,50,2,.6,.8],[250,40,3,1.1,.4],[60,230,2,.8,.7],[330,260,2,1,.2],[210,150,2,.7,.5]];
  const SKY = 'M0 150V108H28V96Q28 84 38 78Q48 84 48 96V108H70V60L76 48L82 60V108H110V92Q110 52 170 40Q230 52 230 92V108H262V58L268 44L274 58V108H300V98Q300 84 312 78Q324 84 324 98V108H350V92Q350 80 362 74Q374 80 374 92V108H390V150Z';
  const win = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2"/>`;
  const scene = () => STARS.map(s => `<i class="sp-star" style="left:${s[0] / 3.9}%;top:${s[1] / 8.44}%;width:${s[2]}px;height:${s[2]}px;animation-duration:${3 / s[3]}s;animation-delay:-${s[4] * 3}s"></i>`).join('')
    + `<svg class="sp-moon" viewBox="0 0 90 90"><mask id="sp-cut"><rect width="90" height="90" fill="#fff"/><circle cx="66" cy="36" r="31.3" fill="#000"/></mask><circle cx="50" cy="44" r="36" fill="#e8fff1" mask="url(#sp-cut)"/></svg>`
    + `<svg class="sp-lantern" viewBox="0 0 70 150"><defs><radialGradient id="sp-glow"><stop stop-color="#6ee7a0" stop-opacity=".59"/><stop offset="1" stop-color="#6ee7a0" stop-opacity="0"/></radialGradient></defs><circle cx="35" cy="68" r="44" fill="url(#sp-glow)"/><path d="M35 0V28" stroke="#cfe0d6" stroke-width="1.5"/><path d="M27 28h16l6 12H21Z" fill="#6ee7a0"/><path d="M21 40h28c4 10 6 22 3 36c-2 12-8 20-17 26c-9-6-15-14-17-26c-3-14-1-26 3-36Z" fill="#6ee7a033" stroke="#cfe0d6" stroke-width="1.5"/><path d="M35 40V102M26 44c-2 16-2 40 9 58M44 44c2 16 2 40-9 58" fill="none" stroke="#cfe0d6" stroke-opacity=".7"/><path d="M30 102h10l3 8H27Z" fill="#6ee7a0"/><circle cx="35" cy="114" r="3" fill="#cfe0d6"/><circle class="sp-flame" cx="35" cy="68" r="9" fill="#e8fff1"/></svg>`
    + `<svg class="sp-mosque" viewBox="0 0 390 170" preserveAspectRatio="none"><path d="${SKY}" transform="translate(-30 -22) scale(1.08)" fill="#2a6b5280"/><g transform="translate(0 20)"><path d="${SKY}" fill="#173d2e" stroke="#cfe0d659"/><g fill="#6ee7a099">${win(74,80,4,9)}${win(266,80,4,9)}${win(166,78,6,12)}${win(190,78,6,12)}${win(36,94,4,8)}${win(310,94,4,8)}</g></g></svg>`
    + `<div class="sp-card"><img src="./assets/brand/splash-icon.webp" alt="Ruang Ilmu"><div><strong>Ruang Ilmu</strong><span dir="rtl" lang="ar">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</span></div></div>`;

  function open(html) {
    close();
    layer = document.createElement('div');
    layer.className = 'sp-layer';
    layer.innerHTML = '<div class="sp-orbs"></div>' + html;
    document.body.appendChild(layer);
    document.documentElement.classList.add('sp-open');
  }
  function close() {
    clearInterval(timer);
    clearTimeout(wait);
    layer?.remove();
    layer = null;
    document.documentElement.classList.remove('sp-open');
  }
  function finish() {
    if (!manual) store(local, 'ri-intro-seen', '1');
    close();
  }
  function intro(again) {
    manual = !!again;
    open('<div class="sp-text">' + LINES.map((t, i) => `<p class="sp-l${i}">${t}</p>`).join('') + '</div><button type="button" class="sp-skip">Skip</button><progress class="sp-bar" max="' + TOTAL + '" value="0"></progress>');
    const skip = layer.querySelector('.sp-skip'), bar = layer.querySelector('.sp-bar'), rows = layer.querySelectorAll('.sp-text p');
    skip.addEventListener('click', () => (manual ? history.back() : finish()));
    let elapsed = 0, last = performance.now();
    timer = setInterval(() => {
      const now = performance.now();
      if (!document.hidden) elapsed += now - last;
      last = now;
      rows.forEach((row, i) => row.classList.toggle('on', elapsed >= DELAYS[i]));
      skip.classList.toggle('on', elapsed >= 2500);
      bar.value = elapsed;
      if (elapsed >= TOTAL) (manual ? history.back() : finish());
    }, 50);
  }
  // Splash singkat (ketuk untuk melewati), lalu langkah berikutnya.
  function splash(next) {
    open(scene());
    wait = setTimeout(next, 2000);
    layer.addEventListener('click', e => { e.stopPropagation(); clearTimeout(wait); next(); }, { once: true });
  }
  const phone = () => matchMedia('(max-width:700px)').matches;
  window.RIIntro = {
    replay() {
      history.pushState({ riPage: 'more', riIntro: true }, '', '#more');
      if (phone()) intro(true);
      else { manual = true; splash(() => intro(true)); }
    }
  };
  window.addEventListener('popstate', () => { if (layer) finish(); });

  // Otomatis sekali per sesi tab: splash, lalu intro bagi pengguna baru.
  if (!phone() || store(session, 'ri-splash')) return;
  store(session, 'ri-splash', '1');
  splash(() => (store(local, 'ri-intro-seen') ? close() : intro(false)));
})();
