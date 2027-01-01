(() => {
  'use strict';
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const q = { index:null, data:null, currentSurah:1, currentVerse:1, query:'', filter:'Semua', listScroll:0,
    previousPage:'home', lastRead:null, loading:false, fromBookmark:false };
  const page = $('#quran-page');
  if (!page) return;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const base = './assets/quran/';
  function showShell() {
    $$('.page').forEach(p => p.classList.remove('active'));
    page.classList.add('active');
    $$('.bottom-link').forEach(b => b.classList.toggle('active', b.dataset.page === 'quran'));
    $$('.nav-link').forEach(b => b.classList.toggle('active', b.dataset.page === 'quran'));
  }
  function leaveShell(target='home') {
    page.classList.remove('active');
    const targetEl = $('#'+({home:'home-page',abs:'abs-page',more:'more-page',bookmark:'bookmark-page',science:'sains-page',artikel:'artikel-page',hadith:'hadits-page',hadis:'hadis-page',story:'kisah-page',kisah:'kisah-page',tafsir:'tafsir-page'}[target] || 'coming-page'));
    if (targetEl) targetEl.classList.add('active');
    $$('.bottom-link').forEach(b => b.classList.toggle('active', b.dataset.page === target));
    $$('.nav-link').forEach(b => b.classList.toggle('active', b.dataset.page === target));
  }
  async function loadIndex() {
    if (q.index) return q.index;
    const r = await fetch(base+'index.json');
    if (!r.ok) throw new Error('Daftar surah tidak dapat dimuat.');
    q.index = await r.json();
    return q.index;
  }
  function readSetting(key) {
    return new Promise(resolve => {
      try {
        const req = indexedDB.open('ruang-ilmu-web', 3);
        req.onsuccess = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains('settings')) { resolve(null); return; }
          const get = db.transaction('settings').objectStore('settings').get(key);
          get.onsuccess = () => resolve(get.result?.value ?? null);
          get.onerror = () => resolve(null);
        };
        req.onerror = () => resolve(null);
      } catch (_) { resolve(null); }
    });
  }
  function writeSetting(key, value) {
    try {
      const req = indexedDB.open('ruang-ilmu-web', 3);
      req.onsuccess = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains('settings')) return;
        const tx = db.transaction('settings','readwrite');
        tx.objectStore('settings').put({key,value});
      };
    } catch (_) {}
  }
  async function loadPrefs() {
    const last = await readSetting('quranLastRead');
    q.lastRead = last || q.lastRead;
    syncHomeResume();
  }
  async function syncHomeResume() {
    const button=$('#home-quran-resume');
    const detail=$('#home-quran-resume-detail');
    const short=name=>{detail.dataset.short=`${name} : ${q.lastRead.verse}`;};
    if(q.lastRead)short('Surah '+q.lastRead.surah);
    if(!button||!detail)return;
    button.hidden=!q.lastRead;
    if(!q.lastRead)return;
    try{
      const list=await loadIndex();
      const meta=list.find(item=>Number(item.number)===Number(q.lastRead.surah));
      if(meta?.name)short(meta.name);
      detail.textContent=`Terakhir: ${meta?.name||('Surah '+q.lastRead.surah)}, ayat ${q.lastRead.verse}`;
    }catch(_){detail.textContent=`Terakhir: Surah ${q.lastRead.surah}, ayat ${q.lastRead.verse}`;}
  }
  function setListView() {
    $('#quran-list-view').hidden=false; $('#quran-reader-view').hidden=true;
    showShell();
    $('#quran-search').value=q.query;
    renderList();
    requestAnimationFrame(()=>{ $('#quran-surah-list').scrollTop=0; window.scrollTo(0,q.listScroll); });
  }
  // "2:282" atau "2 : 282"; selain itu null (pencarian nama/arti biasa).
  function parseRef(text) {
    const m=String(text).match(/^\s*(\d+)\s*:\s*(\d+)\s*$/);
    if(!m||!q.index)return null;
    const number=Number(m[1]), verse=Number(m[2]);
    const meta=q.index.find(s=>s.number===number);
    if(!meta)return {error:`Surah ${number} tidak ada. Nomor surah 1–${q.index.length}.`};
    if(verse<1||verse>meta.verseCount)return {error:`${meta.name} ayat ${verse} tidak ada. Surah ini berisi ayat 1–${meta.verseCount}.`};
    return {number,verse,meta};
  }
  // Mode intip: Lanjut baca tidak berubah, juga setelah Berikutnya dan muat ulang.
  function openRef(ref) { $('#quran-search').blur(); showDetail(ref.number,ref.verse,true,true); }
  function renderList() {
    if (!q.index) return;
    const ref=parseRef(q.query);
    if(ref){
      $('#quran-count').textContent=ref.error?'Tidak ditemukan':'1 hasil';
      $('#quran-surah-list').innerHTML=ref.error?`<p class="muted" role="status">${esc(ref.error)}</p>`:`<button class="quran-surah-item" type="button" data-quran-ref><span class="quran-surah-number">${ref.number}</span><span class="quran-surah-info"><strong>Buka ${esc(ref.meta.name)} ayat ${ref.verse}</strong></span><span class="quran-chevron" aria-hidden="true">›</span></button>`;
      return;
    }
    const term=q.query.trim().toLocaleLowerCase('id');
    const items=q.index.filter(s=>(q.filter==='Semua'||s.revelation===q.filter) && (!term || (s.number+' '+s.name+' '+s.meaningId+' '+s.meaningEn).toLocaleLowerCase('id').includes(term)));
    $('#quran-count').textContent=items.length+' dari 114 surah';
    $('#quran-surah-list').innerHTML=items.length?items.map(s=>`<button class="quran-surah-item" type="button" data-quran-surah="${s.number}"><span class="quran-surah-number">${s.number}</span><span class="quran-surah-info"><strong>${esc(s.name)}</strong><small>${esc(s.meaningId)} · ${esc(s.revelation)} · ${s.verseCount} ayat</small></span><span class="quran-chevron" aria-hidden="true">›</span></button>`).join(''):'<p class="muted">Surah tidak ditemukan.</p>';
  }
  async function loadSurah(number) {
    if(q.data?.surah?.number===number)return q.data;
    const r=await fetch(base+'surah-'+String(number).padStart(3,'0')+'.json');
    if(!r.ok)throw new Error('Data surah belum dapat dimuat.');
    q.data=await r.json(); return q.data;
  }
  function renderTranslation(translation, edition) {
    const foot=translation.footnotes && translation.footnotes!=='[]'
      ? `<div class="quran-footnotes">Catatan penerjemah:\n${esc(translation.footnotes)}</div>` : '';
    return `<article class="quran-verse-panel"><h3>${esc(edition.title)}</h3><div class="quran-translation-text">${esc(translation.text)}</div>${foot}</article>`;
  }
  // Tombol Tafsir dan kajian sains untuk ayat yang tampil. Dimuat terpisah agar terjemahan tidak menunggu.
  let groupIndex=null, links={ref:'',range:null,studies:[]};
  async function loadGroups(){
    if(!groupIndex){const r=await fetch('./assets/tafsir/groups.json');if(!r.ok)throw new Error('Indeks tafsir belum dapat dimuat.');groupIndex=await r.json();}
    return groupIndex;
  }
  function updateLinks(){
    const surah=q.currentSurah, verse=q.currentVerse, ref=surah+':'+verse, tafsir=$('#quran-tafsir-link'), sains=$('#quran-sains-link');
    const current=links={ref,range:null,studies:[]};
    tafsir.hidden=true; sains.hidden=true;
    loadGroups().then(index=>{
      const range=(index[surah]||[]).find(([a,b])=>verse>=a&&verse<=b);
      if(links!==current||!range)return;
      current.range=range;tafsir.textContent=`Tafsir ${range[0]===range[1]?range[0]:range[0]+'–'+range[1]} ›`;tafsir.hidden=false;
    }).catch(console.error);
    // Saat muat ulang di alamat ayat, sains.js (defer) bisa belum jalan.
    const ready=window.RISains?Promise.resolve():new Promise(done=>document.addEventListener('DOMContentLoaded',done,{once:true}));
    ready.then(()=>window.RISains.byVerse(surah,verse)).then(studies=>{
      if(links!==current||!studies.length)return;
      current.studies=studies;sains.textContent=`Ada kajian sains (${studies.length}) ›`;sains.hidden=false;
    }).catch(console.error);
  }
  // Pastikan Back kembali ke ayat ini dengan mode baca yang sama.
  function keepVerse(){history.replaceState({...history.state,riQuran:'detail',number:q.currentSurah,verse:q.currentVerse,fromBookmark:q.fromBookmark},'',`#quran/${q.currentSurah}/${q.currentVerse}`);}
  $('#quran-tafsir-link').addEventListener('click',()=>{keepVerse();window.RITafsir.open(q.currentSurah,q.currentVerse,'ayat');});
  $('#quran-sains-link').addEventListener('click',()=>{
    const open=study=>{keepVerse();window.RISains.open(study.id);};
    if(links.studies.length===1)open(links.studies[0]);else window.RIChoose('Kajian sains',links.studies,open);
  });
  async function renderVerse() {
    const box=$('#quran-verse-content');
    const peek=q.fromBookmark; // dikunci di awal: Back saat memuat tidak boleh mengubah Lanjut baca
    $('#quran-back-list').textContent=peek?'← Kembali':'← Daftar surah';
    box.innerHTML='<p class="muted">Memuat terjemahan…</p>';
    updateLinks();
    try {
      const data=await loadSurah(q.currentSurah);
      const meta=data.surah;
      const verse=data.verses.find(v=>v.number===q.currentVerse);
      if(!verse)throw new Error('Ayat tidak ditemukan.');
      $('#quran-surah-title').textContent=meta.number+'. '+meta.name;
      $('#quran-surah-subtitle').textContent=meta.meaningId+' · '+meta.revelation+' · '+meta.verseCount+' ayat';
      $('#quran-verse-number').max=meta.verseCount;
      $('#quran-verse-number').value=q.currentVerse;
      $('#quran-verse-total').textContent='dari '+meta.verseCount;
      $('#quran-verse-position').textContent='Ayat '+q.currentVerse+' / '+meta.verseCount;
      const editions=new Map(data.editions.map(e=>[e.id,e]));
      const panels=[...(verse.translations.id||[]),...(verse.translations.en||[])].map(t=>renderTranslation(t,editions.get(t.editionId))).join('');
      box.innerHTML=`<div class="quran-verse-number-label">QS ${meta.name} · ${meta.number}:${q.currentVerse} · Indeks ${verse.globalNumber}</div>${panels}`;
      const shared=['id','en'].flatMap(lang=>(verse.translations[lang]||[]).map(t=>({lang,t,e:editions.get(t.editionId)})));
      box.append(window.RIShare.actions({kind:"Ayat Al-Qur'an",name:`QS-${meta.number}-${q.currentVerse}`,
        head:[`QS ${meta.name} (${meta.number}:${q.currentVerse})`],
        blocks:shared.map(({lang,t})=>({label:lang==='id'?'Indonesia':'English',text:t.text,notes:t.footnotes==='[]'?'':t.footnotes})),
        sources:shared.map(({lang,e})=>`Sumber terjemahan ${lang==='id'?'Indonesia':'English'}: ${e.author} · QuranEnc.com · versi ${e.version}`)}));
      $('#quran-prev').disabled=q.currentVerse<=1;
      $('#quran-next').disabled=q.currentVerse>=meta.verseCount;
      if(!peek){
        writeSetting('quranLastRead',{surah:q.currentSurah,verse:q.currentVerse});
        q.lastRead={surah:q.currentSurah,verse:q.currentVerse};
        syncHomeResume();
      }
      await refreshBookmarkButton();
    } catch(err) {
      box.innerHTML='<p class="muted">Terjemahan surah tidak dapat dimuat. Jika sedang offline, pastikan surah ini pernah dibuka saat online.</p>';
      console.error(err);
    }
  }
  function toastBookmark(message){const t=$('#toast');if(t){t.textContent=message;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2200);}}
  async function refreshBookmarkButton(){
    const button=$('#quran-bookmark-toggle');
    if(!button||!window.RIBookmarks)return;
    try{
      const saved=await window.RIBookmarks.isSaved('quran',q.currentSurah+':'+q.currentVerse);
      button.textContent=saved?'★ Tersimpan di Bookmark':'☆ Simpan ke Bookmark';
      button.classList.toggle('saved',saved);
      button.setAttribute('aria-pressed',String(saved));
    }catch(_){}
  }
  async function showDetail(number, verse=1, push=true, fromBookmark=false) {
    q.currentSurah=number; q.currentVerse=verse; q.fromBookmark=fromBookmark;
    if(push) {
      q.listScroll=window.scrollY;
      history.pushState({riQuran:'detail',number,verse,fromBookmark},'',`#quran/${number}/${verse}`);
    }
    showShell();
    $('#quran-list-view').hidden=true; $('#quran-reader-view').hidden=false;
    await renderVerse();
    window.scrollTo(0,0);
  }
  async function showList(push=true) {
    if(push)history.pushState({riQuran:'list'},'','#quran');
    showShell();
    $('#quran-list-view').hidden=false; $('#quran-reader-view').hidden=true;
    try {await loadIndex();renderList();} catch(err){$('#quran-surah-list').innerHTML='<p class="muted">Daftar surah gagal dimuat. Coba lagi saat online.</p>';console.error(err);}
    window.scrollTo(0,q.listScroll);
  }
  function openQuran() {
    q.fromBookmark=false;
    q.previousPage=$$('.page.active')[0]?.id?.replace('-page','') || 'home';
    if(q.previousPage==='quran')q.previousPage='home';
    q.listScroll=0;
    history.pushState({riQuran:'list',previousPage:q.previousPage},'','#quran');
    showList(false);
  }
  function openBookmark(ref){
    const parts=String(ref).split(':').map(Number);
    if(parts.length!==2||!Number.isInteger(parts[0])||!Number.isInteger(parts[1]))return;
    q.previousPage='bookmark';q.fromBookmark=true;
    history.pushState({riQuran:'detail',number:parts[0],verse:parts[1],fromBookmark:true,previousPage:'bookmark'},'',`#quran/${parts[0]}/${parts[1]}`);
    showDetail(parts[0],parts[1],false,true);
  }
  // Dari hasil pencarian: mode intip, Lanjut baca tidak berubah.
  function openSearch(ref){
    const [number,verse]=String(ref).split(':').map(Number);
    q.previousPage='search';q.fromBookmark=true;
    history.pushState({riQuran:'detail',number,verse,fromBookmark:true,previousPage:'search'},'',`#quran/${number}/${verse}`);
    showDetail(number,verse,false,true);
  }
  // Ayat Pilihan: mode intip, Lanjut baca tidak berubah.
  function peekVerse(number,verse,from) {
    q.previousPage=from;q.fromBookmark=true;
    history.pushState({riQuran:'detail',number,verse,fromBookmark:true,previousPage:from},'',`#quran/${number}/${verse}`);
    return showDetail(number,verse,false,true);
  }
  window.RIQuran={openBookmark,openSearch,reloadPrefs:loadPrefs};
  // Capture only Quran navigation so the existing ABS and other app routes remain untouched.
  document.addEventListener('click',e=>{
    const nav=e.target.closest('[data-page="quran"]');
    const featured=e.target.closest('#featured-verse-card');
    if(nav){e.preventDefault();e.stopImmediatePropagation();openQuran();return;}
    if(featured && !e.target.closest('#random-verse') && !e.target.closest('.verse-footnote-trigger') && !e.target.closest('#verse-footnote')) {
      e.preventDefault();e.stopImmediatePropagation();
      const ref=$('#verse-ref').textContent.match(/^QS\s+(.+?)\s*·\s*(\d+)$/);
      if(ref) (async()=>{const list=await loadIndex();const meta=list.find(s=>s.name.toLowerCase()===ref[1].trim().toLowerCase());if(meta)peekVerse(meta.number,Number(ref[2]),'home');})();
      return;
    }
    if(e.target.closest('[data-quran-ref]')){const ref=parseRef(q.query);if(ref&&!ref.error)openRef(ref);return;}
    const surah=e.target.closest('[data-quran-surah]');
    if(surah){showDetail(Number(surah.dataset.quranSurah),1,true);return;}
  },true);
  $$('[data-quran-filter]').forEach(b=>b.addEventListener('click',()=>{q.filter=b.dataset.quranFilter;$$('[data-quran-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));renderList();}));
  // Lompat ke ayat: perilaku dan teks mengikuti QuranScreen.java, tetapi mode intip (Lanjut baca tetap).
  const jump=$('#quran-jump'), jumpSurah=$('#jump-surah'), jumpVerse=$('#jump-verse');
  const jumpMeta=()=>/^\d+$/.test(jumpSurah.value.trim())?q.index?.find(s=>s.number===Number(jumpSurah.value)):null;
  function jumpInfo(){
    const meta=jumpMeta();
    $('#jump-surah-info').textContent=meta?`${meta.name} • ${meta.verseCount} ayat`:'Nomor surah 1-114';
    $('#jump-verse-info').textContent=meta?`Ayat 1-${meta.verseCount}`:'';
    $('#jump-error').textContent='';
  }
  // Keyboard HP (terutama iOS) bisa menutupi lembar; naikkan setinggi bagian yang tertutup.
  const liftSheet=()=>{const v=window.visualViewport;jump.style.marginBottom=v&&jump.open?Math.max(0,window.innerHeight-v.height-v.offsetTop)+'px':'';};
  window.visualViewport?.addEventListener('resize',liftSheet);
  window.visualViewport?.addEventListener('scroll',liftSheet);
  $('#quran-jump-open').addEventListener('click',async()=>{try{await loadIndex();}catch(_){toastBookmark('Daftar surah belum dapat dimuat.');return;}$('#quran-jump-form').reset();jumpInfo();jump.showModal();window.RIModal.opened(jump);liftSheet();jumpSurah.focus();});
  jumpSurah.addEventListener('input',jumpInfo);
  jumpVerse.addEventListener('input',()=>{$('#jump-error').textContent='';});
  jumpSurah.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();jumpVerse.focus();}});
  $('#quran-jump-form').addEventListener('submit',e=>{
    e.preventDefault();
    const s=jumpSurah.value.trim(), v=jumpVerse.value.trim();
    const fail=(text,input)=>{$('#jump-error').textContent=text;input.focus();};
    if(!s)return fail('Isi nomor surah 1-114.',jumpSurah);
    if(!/^\d+$/.test(s)||(v&&!/^\d+$/.test(v)))return fail('Nomor surah dan ayat harus berupa angka.',/^\d+$/.test(s)?jumpVerse:jumpSurah);
    const meta=jumpMeta();
    if(!meta)return fail('Nomor surah 1-114.',jumpSurah);
    const verse=v?Number(v):1;
    if(verse<1||verse>meta.verseCount)return fail(`Surah ${meta.name} memiliki ayat 1-${meta.verseCount}.`,jumpVerse);
    window.RIModal.closeThen(jump,()=>showDetail(meta.number,verse,true,true));
  });
  jump.addEventListener('click',e=>{if(e.target===jump)jump.close();}); // ketuk di luar lembar
  $('#quran-search').addEventListener('input',e=>{q.query=e.target.value;renderList();});
  $('#quran-search').addEventListener('keydown',e=>{if(e.key!=='Enter')return;const ref=parseRef(q.query);if(ref&&!ref.error){e.preventDefault();openRef(ref);}});
  $('#home-quran-resume').addEventListener('click',()=>{if(q.lastRead)showDetail(q.lastRead.surah,q.lastRead.verse,true);});
  $('#quran-back-list').addEventListener('click',()=>history.back());
  $('#quran-bookmark-toggle').addEventListener('click',async()=>{
    const ref=q.currentSurah+':'+q.currentVerse;
    try{
      if(await window.RIBookmarks.isSaved('quran',ref)){await window.RIBookmarks.remove('quran',ref);toastBookmark('Bookmark dihapus.');}
      else{const meta=q.data?.surah;await window.RIBookmarks.save('quran',ref,`Al-Qur'an • ${meta?.number||q.currentSurah}. ${meta?.name||''} • Ayat ${q.currentVerse}`);toastBookmark('Disimpan ke Bookmark.');}
      await refreshBookmarkButton();
    }catch(err){console.error(err);toastBookmark('Bookmark tidak dapat disimpan.');}
  });
  $('#quran-prev').addEventListener('click',()=>{if(q.currentVerse>1){q.currentVerse--;history.replaceState({...history.state,verse:q.currentVerse},'',`#quran/${q.currentSurah}/${q.currentVerse}`);renderVerse();window.scrollTo(0,0);}});
  $('#quran-next').addEventListener('click',()=>{const total=q.data?.surah?.verseCount||1;if(q.currentVerse<total){q.currentVerse++;history.replaceState({...history.state,verse:q.currentVerse},'',`#quran/${q.currentSurah}/${q.currentVerse}`);renderVerse();window.scrollTo(0,0);}});
  $('#quran-open-verse').addEventListener('click',()=>{const n=Number($('#quran-verse-number').value),total=q.data?.surah?.verseCount||1;if(Number.isInteger(n)&&n>=1&&n<=total){q.currentVerse=n;history.replaceState({...history.state,verse:n},'',`#quran/${q.currentSurah}/${n}`);renderVerse();window.scrollTo(0,0);}else $('#quran-verse-number').focus();});
  $('#quran-verse-number').addEventListener('keydown',e=>{if(e.key==='Enter')$('#quran-open-verse').click();});
  window.addEventListener('popstate',e=>{
    const st=e.state;
    if(st?.riQuran==='detail'){q.currentSurah=st.number;q.currentVerse=st.verse;q.fromBookmark=!!st.fromBookmark;showShell();$('#quran-list-view').hidden=true;$('#quran-reader-view').hidden=false;renderVerse();window.scrollTo(0,0);}
    else if(st?.riQuran==='list'){q.fromBookmark=false;showList(false);}
    else if(st?.riPage){q.fromBookmark=false;} // halaman riPage dipulihkan oleh app.js
    else if(page.classList.contains('active')){q.fromBookmark=false;leaveShell(st?.page||q.previousPage||'home');}
  });
  // If the browser restores a Quran hash after reload, restore the same reader location.
  if(/^#quran\/\d+\/\d+$/.test(location.hash)){const m=location.hash.match(/^#quran\/(\d+)\/(\d+)$/);q.previousPage=history.state?.previousPage||'home';showDetail(Number(m[1]),Number(m[2]),false,!!history.state?.fromBookmark);}
  else if(location.hash==='#quran'){q.previousPage='home';showList(false);}
  else if(location.hash==='#bookmark'&&window.RIBookmarks){window.RIBookmarks.show();}
  loadPrefs();
  // Expose a lightweight lookup for the featured-verse card once its data is loaded.
  window.addEventListener('load',async()=>{
    try {
      const home=await (await fetch('./assets/home-verses.json')).json();
      const list=await loadIndex();
      const featured=$('#featured-verse-card');
      const current=home.verses?.[0];
      if(current && featured){
        const meta=list.find(s=>s.name.toLowerCase()===current.surah.toLowerCase());
        if(meta)featured.dataset.surah=meta.number;
      }
    } catch(_) {}
  });
})();