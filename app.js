// Popup (dialog) dan Back: membuka popup menambah satu entri riwayat, sehingga Back hanya menutup popup.
// Harus terdaftar paling awal, supaya penangan popstate halaman tidak ikut berjalan.
window.RIModal=(()=>{
  const dialogs=new Set();let leaving=false,after=null;
  const anyOpen=()=>[...dialogs].some(d=>d.open);
  const push=()=>{if(!history.state?.riDialog)history.pushState({...history.state,riDialog:true},'');};
  // Popup ditutup lewat tombol, Esc, atau ketuk di luar: buang entri popup dari riwayat.
  const drop=()=>{if(!leaving&&!anyOpen()&&history.state?.riDialog){leaving=true;history.back();}};
  window.addEventListener('popstate',e=>{
    if(leaving){leaving=false;e.stopImmediatePropagation();if(anyOpen())push();const run=after;after=null;run?.();return;}
    if(anyOpen()){e.stopImmediatePropagation();dialogs.forEach(d=>{if(d.open)d.close();});return;}
    if(e.state?.riDialog)e.stopImmediatePropagation();
  },true);
  if(history.state?.riDialog){const {riDialog,...rest}=history.state;history.replaceState(rest,'');}
  return {
    // Dipanggil sesudah showModal().
    opened(d){if(!dialogs.has(d)){dialogs.add(d);d.addEventListener('close',drop);}if(!leaving)push();},
    // Untuk aksi yang berpindah halaman: tutup dulu, jalankan setelah entri popup terbuang.
    closeThen(d,run){d.close();if(history.state?.riDialog){after=run;drop();}else run();}
  };
})();
(() => {
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const state = { page: 'home', absMode: 'latin', absFiles: {}, hafalanCover: 'arti', hafalanOpen: new Set(), kisahIndex:null, kisahSearchText:{}, kisahQuery:'', kisahListScroll:0, kisahFolder:null, kisahOpeningId:null, kisahCurrent:null, kisahFontSize:17, kisahAlign:'left', kisahReadSession:null, kisahTimer:null, kisahLastTick:0, kisahSegmentMs:Array(20).fill(0), kisahReadMask:0, kisahActiveMs:0, kisahQualifiedAt:-1 };
  const pageIds = {home:'home-page', abs:'abs-page', more:'more-page', bookmark:'bookmark-page', story:'kisah-page', tafsir:'tafsir-page', science:'sains-page', artikel:'artikel-page', hadith:'hadits-page', hadis:'hadis-page', search:'search-page', sbs:'sbs-page'};
  const comingNames = {quran:"Al-Qur'an",bookmark:'Bookmark',sbs:'Sehari Bersama Sunnah'};
  let toastTimer;
  function toast(message){const el=$('#toast');el.textContent=message;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2400)}
  function navigate(page, fromHistory=false){if(page!=='tafsir')window.leaveTafsirReader?.();if((state.page==='story'&&page!=='story')||(state.page==='artikel'&&page!=='artikel'))pauseKisahTimer();state.page=page;$$('.page').forEach(p=>p.classList.remove('active'));const target=pageIds[page]||'coming-page';const comingPage=$('#coming-page');if(comingPage)comingPage.hidden=(page==='tafsir');if(page==='tafsir'&&comingPage)comingPage.classList.remove('active');$('#'+target).classList.add('active');if(target==='coming-page')$('#coming-title').textContent=comingNames[page]||'Segera hadir';$$('[data-page]').forEach(b=>b.classList.toggle('active',b.dataset.page===page));if(!fromHistory)history.pushState({riPage:page},'',page==='home'?'#home':'#'+page);window.scrollTo({top:0,behavior:'instant'});if(page==='abs')renderAbs();if(page==='bookmark')renderBookmarks();if(page==='story'&&!state.kisahOpeningId)renderKisahList();if(page==='tafsir')window.initTafsirReader?.();if(page==='sbs')window.RISBS?.show();if(page==='science')window.RISains?.list();if(page==='hadith')window.RIHadits?.list();if(page==='story')window.RISains?.cerita();}
  window.RINavigate=page=>navigate(page,true);
  // Dibuka dari hasil pencarian: Back kembali ke hasil, bukan ke daftar kisah.
  window.RIKisah={open:id=>{state.kisahOpeningId=id;state.kisahFolder=null;navigate('story',true);openKisahArticle(id).finally(()=>{state.kisahOpeningId=null});}};
  document.addEventListener('click',e=>{const b=e.target.closest('[data-page]');if(b){e.preventDefault();navigate(b.dataset.page)}});
  async function loadText(file){if(state.absFiles[file])return state.absFiles[file];const response=await fetch('./assets/abs/'+file+'.md');if(!response.ok)throw new Error('Gagal memuat '+file);const text=await response.text();state.absFiles[file]=text.replace(/^\uFEFF/,'');return state.absFiles[file]}
  function parseArabic(source){const map=new Map();let key=null;source.replace(/\uFEFF/g,'').split(/\r?\n/).forEach(raw=>{const line=raw.trim();if(!line||line.startsWith('#'))return;if(line.startsWith('@'))key=line.slice(1).trim();else if(key)map.set(key,(map.get(key)||'')+(map.has(key)?'\n':'')+line)});return map}
  function blocks(md){return md.replace(/\r/g,'').split(/\n[ \t]*\n/).map(s=>s.trim()).filter(Boolean)}
  function inline(text){return text.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/\*(.+?)\*/g,'<em>$1</em>')}
  function markdownBlock(block){if(block==='---')return '<hr>';if(/^###\s/.test(block))return '<h3>'+inline(block.replace(/^###\s*/,''))+'</h3>';if(/^##\s/.test(block))return '<h2>'+inline(block.replace(/^##\s*/,''))+'</h2>';if(/^#\s/.test(block))return '<h1>'+inline(block.replace(/^#\s*/,''))+'</h1>';if(/^>/.test(block))return '<blockquote>'+inline(block.replace(/^>\s*/,''))+'</blockquote>';if(/^(?:- |\* )/m.test(block)){return '<ul>'+block.split(/\n/).filter(x=>/^(?:- |\* )/.test(x)).map(x=>'<li>'+inline(x.replace(/^(?:- |\* )/,''))+'</li>').join('')+'</ul>'}return '<p>'+inline(block.replace(/\n/g,' '))+'</p>'}
  function arabBlock(text){return text?'<div class="arabic-text" lang="ar" dir="rtl">'+text.split('\n').map(s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')).join('<br>')+'</div>':'<p class="muted">Teks Arab belum tersedia.</p>'}
  function renderAll(md,arab,onlyArabic=false){const map=parseArabic(arab);let html='';for(const block of blocks(md)){if(onlyArabic&&block==='---')break;if(block.startsWith('>')){const key=block.replace(/^>\s*/,'').trim();html+=arabBlock(map.get(key));if(!onlyArabic)html+=markdownBlock(block);else if(key.endsWith('(3x)')&&!map.get(key)?.includes('×'))html+='<p>(3x)</p>';}else if(!onlyArabic||block.startsWith('#')||block.startsWith('**'))html+=markdownBlock(block);}return html}
  function renderHafalan(md){const groups=[];let current=null,afterLatin=false;for(const block of blocks(md)){const isLatin=block.startsWith('>');const isMeaning=!isLatin&&afterLatin&&!block.startsWith('#')&&!block.startsWith('**')&&!block.startsWith('-');if(!isLatin&&!isMeaning&&current){groups.push(current);current=null}if(isLatin||isMeaning){if(!current)current={latin:[],arti:[]};current[isLatin?'latin':'arti'].push(block)}else groups.push({static:markdownBlock(block)});afterLatin=isLatin;}if(current)groups.push(current);let n=0;return '<div class="hafalan-controls"><span>Tutup:</span><button data-cover="arti" class="'+(state.hafalanCover==='arti'?'active':'')+'">Arti</button><button data-cover="latin" class="'+(state.hafalanCover==='latin'?'active':'')+'">Latin</button></div><button class="hafalan-all" data-hafalan-all>'+(state.hafalanOpen.size===groups.filter(g=>!g.static).length?'Tutup semua':'Buka semua')+'</button>'+groups.map(g=>{if(g.static)return g.static;const id=n++;const open=state.hafalanOpen.has(id);const latin=g.latin.map(b=>markdownBlock(b)).join('');const arti=g.arti.map(b=>markdownBlock(b)).join('');const showLatin=state.hafalanCover==='arti'||open;const showArti=state.hafalanCover==='latin'||open;return '<article class="hafalan-item" data-hafalan="'+id+'"><div class="latin-line" '+(showLatin?'':'hidden')+'>'+latin+'</div><div class="arti-line" '+(showArti?'':'hidden')+'>'+arti+'</div><button class="cover-button" data-toggle-hafalan="'+id+'">Ketuk untuk '+(open?'tutup':('lihat '+state.hafalanCover))+'</button></article>'}).join('')}
  async function renderAbs(){const box=$('#abs-content');box.innerHTML='<p class="muted">Memuat bacaan…</p>';$$('.abs-tab').forEach(b=>{const active=b.dataset.mode===state.absMode;b.classList.toggle('active',active);b.setAttribute('aria-selected',String(active))});try{if(state.absMode==='latin'){box.innerHTML=blocks(await loadText('latin')).map(markdownBlock).join('')}else if(state.absMode==='all'){box.innerHTML=renderAll(await loadText('both'),await loadText('arab'))}else if(state.absMode==='arab'){box.innerHTML=renderAll(await loadText('both'),await loadText('arab'),true)}else{box.innerHTML=renderHafalan(await loadText('both'))}}catch(err){box.innerHTML='<p>Konten belum dapat dimuat. Periksa koneksi atau muat ulang halaman.</p>';console.error(err)}}
  $$('.abs-tab').forEach(b=>b.addEventListener('click',()=>{state.absMode=b.dataset.mode;state.hafalanOpen.clear();savePrefs();renderAbs()}));
  $('#abs-content').addEventListener('click',e=>{const cover=e.target.closest('[data-cover]');if(cover){state.hafalanCover=cover.dataset.cover;state.hafalanOpen.clear();savePrefs();renderAbs();return}const toggle=e.target.closest('[data-toggle-hafalan]');if(toggle){const id=Number(toggle.dataset.toggleHafalan);state.hafalanOpen.has(id)?state.hafalanOpen.delete(id):state.hafalanOpen.add(id);renderAbs();return}if(e.target.closest('[data-hafalan-all]')){const items=$$('.hafalan-item',$('#abs-content'));if(state.hafalanOpen.size===items.length)state.hafalanOpen.clear();else items.forEach((_,i)=>state.hafalanOpen.add(i));renderAbs()}});
  // Putaran acak: semua item muncul sekali sebelum ada yang terulang. Posisi disimpan di perangkat.
  const deckMemory={};
  function shuffle(list){const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
  function deckPick(key,ids,advance){
    let saved=deckMemory[key];
    try{saved=JSON.parse(localStorage.getItem('ri-deck-'+key))||saved}catch(_){}
    let order=Array.isArray(saved?.order)?saved.order:[],pos=Number.isInteger(saved?.pos)?saved.pos:0;
    if(order.length!==ids.length||!ids.every(id=>order.includes(id))){
      // Daftar baru atau berubah: yang sudah muncul tetap dihitung.
      const seen=order.slice(0,pos+1).filter(id=>ids.includes(id));
      order=[...seen,...shuffle(ids.filter(id=>!seen.includes(id)))];pos=Math.max(seen.length-1,0);
    }
    if(advance&&++pos>=order.length){
      const last=order[order.length-1];order=shuffle(ids);pos=0;
      if(order.length>1&&order[0]===last){const j=1+Math.floor(Math.random()*(order.length-1));[order[0],order[j]]=[order[j],order[0]]}
    }
    pos=Math.min(Math.max(pos,0),order.length-1);
    deckMemory[key]={order,pos};
    try{localStorage.setItem('ri-deck-'+key,JSON.stringify(deckMemory[key]))}catch(_){}
    return order[pos];
  }
  window.RIDeck=deckPick;
  async function loadVerses(){
    try{
      const r=await fetch('./assets/home-verses.json');
      const data=await r.json();
      const verses=data.verses||[];
      if(!verses.length)return;
      const indexResponse=await fetch('./assets/quran/index.json');
      const surahIndex=indexResponse.ok?await indexResponse.json():[];
      let drawToken=0;
      const keys=verses.map(v=>v.surah+':'+v.ayah);
      let currentKey=deckPick('ayat',keys,false);
      const draw=async()=>{
        const token=++drawToken;
        const v=verses[keys.indexOf(currentKey)];
        $('#verse-ref').textContent='QS '+v.surah+' · '+v.ayah;
        const textEl=$('#verse-text'),noteBox=$('#verse-footnote');
        textEl.textContent=v.text;
        noteBox.hidden=true;noteBox.replaceChildren();
        const openFootnotes=new Set();
        const meta=surahIndex.find(x=>String(x.name).toLocaleLowerCase('id')===String(v.surah).toLocaleLowerCase('id'));
        if(!meta)return;
        try{
          const sr=await fetch('./assets/quran/surah-'+String(meta.number).padStart(3,'0')+'.json');
          if(!sr.ok)return;
          const surahData=await sr.json();
          if(token!==drawToken)return;
          const verse=surahData.verses?.find(x=>Number(x.number)===Number(v.ayah));
          const translation=verse?.translations?.id?.find(x=>Number(x.editionId)===3)||verse?.translations?.id?.[0];
          const rawNotes=String(translation?.footnotes||'');
          if(!rawNotes||rawNotes==='[]')return;
          const notes=new Map();
          rawNotes.replace(/\[(\d+)\]\s*([\s\S]*?)(?=\n\s*\[\d+\]|$)/g,(_,number,body)=>notes.set(number,body.trim()));
          const markerOrder=[...new Set([...String(v.text).matchAll(/\[(\d+)\]/g)].map(match=>match[1]).filter(number=>notes.has(number)))];
          const renderOpenNotes=()=>{
            textEl.querySelectorAll('[data-verse-footnote]').forEach(button=>button.setAttribute('aria-expanded',String(openFootnotes.has(button.dataset.verseFootnote))));
            noteBox.replaceChildren();
            markerOrder.filter(number=>openFootnotes.has(number)).forEach(number=>{
              const row=document.createElement('div');
              row.className='home-verse-footnote-row';
              const label=document.createElement('strong');
              label.textContent='['+number+'] ';
              row.append(label,document.createTextNode(notes.get(number)||''));
              noteBox.append(row);
            });
            noteBox.hidden=openFootnotes.size===0;
          };
          const marked=safeText(v.text).replace(/\[(\d+)\]/g,(marker,number)=>notes.has(number)?`<button type="button" class="verse-footnote-trigger" data-verse-footnote="${number}" aria-expanded="false" aria-controls="verse-footnote" title="Tampilkan catatan ${number}">${marker}</button>`:marker);
          textEl.innerHTML=marked;
          textEl.querySelectorAll('[data-verse-footnote]').forEach(button=>button.addEventListener('click',event=>{
            event.stopPropagation();
            const number=button.dataset.verseFootnote;
            if(openFootnotes.has(number))openFootnotes.delete(number);else openFootnotes.add(number);
            renderOpenNotes();
          }));
        }catch(error){console.warn('Catatan kaki ayat pilihan tidak dapat dimuat.',error)}
      };
      draw();
      $('#random-verse').addEventListener('click',()=>{currentKey=deckPick('ayat',keys,true);draw()});
    }catch(e){$('#verse-text').textContent='Ayat pilihan belum dapat dimuat.';console.error(e)}
  }
  // IndexedDB v2: existing settings are preserved; bookmarks are added as a separate store.
  const DB_NAME='ruang-ilmu-web',DB_VERSION=3;let dbPromise;
  function db(){if(dbPromise)return dbPromise;dbPromise=new Promise((resolve,reject)=>{const req=indexedDB.open(DB_NAME,DB_VERSION);req.onupgradeneeded=()=>{const d=req.result;if(!d.objectStoreNames.contains('settings'))d.createObjectStore('settings',{keyPath:'key'});if(!d.objectStoreNames.contains('bookmarks'))d.createObjectStore('bookmarks',{keyPath:'id'});if(!d.objectStoreNames.contains('kisahRead'))d.createObjectStore('kisahRead',{keyPath:'id'})};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)});return dbPromise}
  async function getSettings(){try{const d=await db();return await new Promise((resolve,reject)=>{const r=d.transaction('settings').objectStore('settings').getAll();r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}catch(e){return []}}
  async function putSettings(items){const d=await db();return new Promise((resolve,reject)=>{const tx=d.transaction('settings','readwrite');const store=tx.objectStore('settings');items.forEach(x=>store.put(x));tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error)})}
  async function listBookmarks(){const d=await db();return new Promise((resolve,reject)=>{const r=d.transaction('bookmarks').objectStore('bookmarks').getAll();r.onsuccess=()=>resolve(r.result||[]);r.onerror=()=>reject(r.error)})}
  async function isBookmarked(kind,ref){const d=await db();return new Promise((resolve,reject)=>{const r=d.transaction('bookmarks').objectStore('bookmarks').get(kind+':'+ref);r.onsuccess=()=>resolve(!!r.result);r.onerror=()=>reject(r.error)})}
  async function saveBookmark(kind,ref,label){const d=await db();return new Promise((resolve,reject)=>{const tx=d.transaction('bookmarks','readwrite');tx.objectStore('bookmarks').put({id:kind+':'+ref,kind,ref,label,note:'',savedAt:new Date().toISOString()});tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error)})}
  async function deleteBookmark(kind,ref){const d=await db();return new Promise((resolve,reject)=>{const tx=d.transaction('bookmarks','readwrite');tx.objectStore('bookmarks').delete(kind+':'+ref);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error)})}
  window.RIBookmarks={list:listBookmarks,isSaved:isBookmarked,save:saveBookmark,remove:deleteBookmark,render:()=>renderBookmarks(),show:()=>navigate('bookmark',true)};
  // Baca/tulis satu nilai di penyimpanan settings. Gagal baca dilempar, supaya tidak menimpa data.
  window.RIStore={
    read:async k=>{const d=await db();return new Promise((resolve,reject)=>{const r=d.transaction('settings').objectStore('settings').get(k);r.onsuccess=()=>resolve(r.result?.value);r.onerror=()=>reject(r.error)})},
    write:(k,value)=>putSettings([{key:k,value}])
  };
  function savePrefs(){putSettings([{key:'absMode',value:state.absMode},{key:'hafalanCover',value:state.hafalanCover}]).catch(()=>toast('Preferensi tidak dapat disimpan.'))}
  async function loadPrefs(){const items=await getSettings();for(const item of items){if(item.key==='absMode'&&['latin','all','arab','hafalan'].includes(item.value))state.absMode=item.value;if(item.key==='hafalanCover'&&['arti','latin'].includes(item.value))state.hafalanCover=item.value;}if(state.page==='abs')renderAbs()}
  function safeText(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
  async function renderBookmarks(){
    const box=$('#bookmark-list');if(!box)return;box.innerHTML='<p class="muted">Memuat bookmark…</p>';
    try{
      const rows=(await listBookmarks()).filter(x=>x.kind==='quran'||x.kind==='kisah'||x.kind==='sains').sort((a,b)=>String(b.savedAt||'').localeCompare(String(a.savedAt||'')));
      if(!rows.length){box.innerHTML='<article class="bookmark-empty card"><svg aria-hidden="true"><use href="#ri-bookmark"></use></svg><h2>Belum ada bookmark</h2><p class="muted">Simpan ayat, kisah, atau kajian melalui tombol Bookmark saat membaca.</p></article>';return;}
      box.innerHTML=rows.map(x=>`<article class="bookmark-item card"><div class="bookmark-item-copy"><strong>${safeText(x.label)}</strong><small>${x.kind==='kisah'?'Kisah Nabi · '+safeText(x.ref):x.kind==='sains'?'Artikel':'Ayat Al-Qur’an · '+safeText(x.ref)}</small></div><div class="bookmark-actions"><button type="button" data-bookmark-open="${safeText(x.ref)}" data-bookmark-kind="${safeText(x.kind)}">Buka</button><button type="button" class="remove" data-bookmark-remove="${safeText(x.ref)}" data-bookmark-kind="${safeText(x.kind)}">Hapus</button></div></article>`).join('');
    }catch(e){box.innerHTML='<p class="muted">Bookmark belum dapat dimuat. Coba muat ulang halaman.</p>';console.error(e)}
  }
  $('#bookmark-list').addEventListener('click',async e=>{
    const open=e.target.closest('[data-bookmark-open]');const remove=e.target.closest('[data-bookmark-remove]');
    if(open){if(open.dataset.bookmarkKind==='sains'){window.RISains?.open(open.dataset.bookmarkOpen);return;}if(open.dataset.bookmarkKind==='kisah'){state.kisahFolder=null;state.kisahOpeningId=open.dataset.bookmarkOpen;navigate('story');openKisahArticle(open.dataset.bookmarkOpen).finally(()=>{state.kisahOpeningId=null});return;}if(window.RIQuran)window.RIQuran.openBookmark(open.dataset.bookmarkOpen);return;}
    if(remove){await deleteBookmark(remove.dataset.bookmarkKind||'quran',remove.dataset.bookmarkRemove);await renderBookmarks();toast('Bookmark dihapus.');}
  });
  // ===== Backup / Restore =====
  // Tombol × semua kotak pencarian. Tampil/sembunyinya diatur CSS (:placeholder-shown).
  document.addEventListener('pointerdown',e=>{if(e.target.closest('.ri-clear'))e.preventDefault();});
  document.addEventListener('click',e=>{const b=e.target.closest('.ri-clear');if(!b)return;e.preventDefault();const input=b.previousElementSibling;input.value='';input.dispatchEvent(new Event('input',{bubbles:true}));input.focus();});
  const dialog=$('#ri-dialog');
  function openDialog(title,content,actions){
    const make=(tag,text,cls)=>{const el=document.createElement(tag);if(text)el.textContent=text;if(cls)el.className=cls;return el};
    const heading=make('h2',title);heading.id='ri-dialog-title';
    const row=make('div','','ri-dialog-actions');
    actions.forEach(a=>{const b=make('button',a.label,a.primary?'primary-button':'ri-dialog-secondary');b.type='button';b.addEventListener('click',()=>{dialog.close();a.run?.()});row.append(b)});
    dialog.replaceChildren(heading,...content.map(c=>{
      if(typeof c==='string')return make('p',c);
      if(c.file)return make('p',c.file,'ri-dialog-file');
      if(c.news){const names={f:'Fitur baru',p:'Perbaikan',s:'Skin'},ul=make('ul','','ri-news');c.news.forEach(([keys,text])=>{const li=make('li');[...keys].forEach(k=>li.append(make('span',names[k],'ri-tag ri-tag-'+k)));li.append(make('span',text));ul.append(li)});return ul}
      if(c.list){const ul=make('ul');c.list.forEach(x=>ul.append(make('li',x)));return ul}
      const dl=make('dl');c.facts.forEach(([k,v])=>dl.append(make('dt',k),make('dd',String(v))));return dl;
    }),row);
    // Apa yang baru: judul dan Tutup tetap di atas, hanya daftar versi yang digulir.
    const news=content.some(c=>c.news);dialog.classList.toggle('ri-dialog-news',news);
    if(news){const head=make('div','','ri-dialog-head');head.append(heading,row);dialog.prepend(head);}
    if(!dialog.open)dialog.showModal();
    window.RIModal.opened(dialog);
  }
  // Traktir Kopi: teks dan tautan sama dengan APK. Hanya tautan biasa, tanpa script Saweria.
  const SUPPORT_TEXT='Ruang Ilmu gratis, tanpa iklan, dan semua fitur serta skin terbuka untuk semua pengguna. Jika bermanfaat, kamu boleh traktir kopi pengembangnya secara sukarela, tanpa imbalan apa pun.';
  const OFFLINE_TEXT='Perlu koneksi internet untuk membuka Saweria.';
  function openSupport(){
    openDialog('Traktir Kopi ☕',[SUPPORT_TEXT,'Kamu akan diarahkan ke browser.',...(navigator.onLine?[]:[OFFLINE_TEXT])],[
      {label:'Nanti saja'},
      {label:'Buka Saweria',primary:true,run:()=>{if(!navigator.onLine){toast(OFFLINE_TEXT);return;}window.open('https://saweria.co/canka','_blank','noopener,noreferrer');}}
    ]);
  }
  $$('[data-kopi]').forEach(b=>b.addEventListener('click',openSupport));
  function backupFileName(d){const p=n=>String(n).padStart(2,'0');return `RuangIlmu-Backup-${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.json`}
  async function backup(){try{flushLast();const [settings,bookmarks,kisahRead]=await Promise.all([getSettings(),listBookmarks(),listKisahRead()]);const now=new Date();const sbs=window.RISBS.export(await window.RIStore.read('sbs'));const payload={app:'Ruang Ilmu Web',formatVersion:1,createdAt:now.toISOString(),settings:[...settings.filter(x=>!['sbs','skin','readSize','readAlign'].includes(x.key)),{key:'skin',value:currentSkin()},...window.RIReader.settings()],bookmarks,kisahRead,sbs};const name=backupFileName(now);const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);
    openDialog('File backup dibuat',['Nama file:',{file:name},'Biasanya ada di aplikasi File > Unduhan (iPhone) atau folder Downloads (PC).','Cek di sana untuk memastikan filenya sudah tersimpan.'],[{label:'Mengerti',primary:true}]);
  }catch(e){toast('Backup tidak dapat dibuat.');console.error(e)}}
  const pickFile=()=>$('#restore-file').click();
  function askRestoreFile(){openDialog('Restore data',['Pilih file berawalan RuangIlmu-Backup dengan tanggal terbaru.','Backup lama bernama ruang-ilmu-backup juga bisa dipakai.'],[{label:'Batal'},{label:'Pilih file',primary:true,run:pickFile}])}
  // Membaca dan memeriksa seluruh isi file sebelum ada data yang ditulis.
  function parseBackup(text){
    const p=JSON.parse(text.replace(/^\uFEFF/,''));
    if(!p||p.app!=='Ruang Ilmu Web'||p.formatVersion!==1||!Array.isArray(p.settings))throw new Error('Format backup tidak dikenali');
    for(const key of ['bookmarks','kisahRead'])if(p[key]!==undefined&&!Array.isArray(p[key]))throw new Error('Isi backup rusak: '+key);
    const settings=p.settings.filter(x=>x&&['absMode','hafalanCover','quranLastRead','quranFontSize','quranAlign'].includes(x.key)||(x?.key==='sainsIntroHidden'&&typeof x.value==='boolean')||(x?.key==='skin'&&Object.hasOwn(SKINS,x.value))||(x?.key==='readSize'&&Number.isFinite(x.value))||(x?.key==='readAlign'&&['left','center','right','justify'].includes(x.value))||(x?.key==='ceritaLast'&&['nabi','artikel'].includes(x.value?.kind)&&typeof x.value.id==='string'&&typeof x.value.title==='string'&&Number.isFinite(x.value.at)));
    // Backup lama hanya punya pilihan Al-Qur'an: jadikan pilihan bersama.
    for(const [old,key] of [['quranFontSize','readSize'],['quranAlign','readAlign']]){const x=settings.find(s=>s.key===old);if(x&&!settings.some(s=>s.key===key))settings.push({key,value:x.value});}
    const bookmarks=(p.bookmarks||[]).filter(x=>x&&typeof x.kind==='string'&&typeof x.ref==='string').map(x=>({id:String(x.id||x.kind+':'+x.ref),kind:x.kind,ref:x.ref,label:String(x.label||''),note:String(x.note||''),savedAt:x.savedAt||new Date().toISOString()}));
    const kisahRead=(p.kisahRead||[]).filter(x=>x&&typeof x.id==='string').map(x=>({id:x.id,read:!!x.read,progress:x.progress||undefined,updatedAt:x.updatedAt||new Date().toISOString()}));
    return {createdAt:p.createdAt,settings,bookmarks,kisahRead,sbs:window.RISBS.parse(p.sbs)};
  }
  // Satu transaksi: semua tersimpan, atau tidak ada yang berubah.
  async function writeBackup(data){const d=await db();return new Promise((resolve,reject)=>{const tx=d.transaction(['settings','bookmarks','kisahRead'],'readwrite');tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error||new Error('Restore dibatalkan'));try{for(const name of ['settings','bookmarks','kisahRead']){const store=tx.objectStore(name);data[name].forEach(x=>store.put(x))}}catch(e){tx.abort();reject(e)}})}
  async function applyRestore(data){
    try{
      const extra=data.sbs?[{key:'sbs',value:window.RISBS.merge(await window.RIStore.read('sbs'),data.sbs)}]:[];
      await writeBackup({...data,settings:[...data.settings,...extra]})
    }catch(e){console.error(e);openDialog('Restore gagal',['Data tidak bisa disimpan. Data di perangkat ini tidak berubah.'],[{label:'Tutup',primary:true}]);return}
    const skin=data.settings.find(x=>x.key==='skin');if(skin)applySkin(skin.value);
    if(data.settings.some(x=>x.key==='ceritaLast')){tracked=null;lastDirty=false;lastStory=undefined;}
    await loadPrefs();await window.RIQuran?.reloadPrefs?.();await window.RIReader.load();if(state.page==='bookmark')await renderBookmarks();if(state.page==='story')await renderKisahList();if(state.page==='science')await window.RISains?.list();await window.RISBS.show();await window.RISBS.homeBar();toast('Restore selesai.');
  }
  async function restore(file){
    let data;
    try{data=parseBackup(await file.text())}catch(e){console.error(e);openDialog('File ini tidak bisa dipakai',['File yang dipilih bukan backup Ruang Ilmu atau isinya rusak. Data di perangkat ini tidak berubah.'],[{label:'Tutup'},{label:'Pilih file lain',primary:true,run:pickFile}]);return}
    const date=new Date(data.createdAt||NaN);
    const marks=kind=>new Set(data.bookmarks.filter(x=>x.kind===kind).map(x=>x.id)).size;
    openDialog('Restore dari file ini?',[{file:file.name},{facts:[
      ['Tanggal backup',isNaN(date)?'Tidak tercatat':date.toLocaleString('id-ID',{dateStyle:'long',timeStyle:'short'})],
      ['Bookmark ayat',marks('quran')],
      ['Bookmark kisah',marks('kisah')],
      ['Bookmark kajian & cerita',marks('sains')],
      ['Cerita & kajian sudah dibaca',data.kisahRead.filter(x=>x.read&&!x.id.startsWith('progress:')).length],
      ['Posisi baca Al-Qur’an',data.settings.some(x=>x.key==='quranLastRead')?'Ada':'Tidak ada'],
      ['Hari SBS tercatat',data.sbs?Object.values(data.sbs.days).filter(x=>x.c.length).length:'Tidak ada di file'],
      ['Pengaturan tampilan',data.settings.filter(x=>!['quranLastRead','ceritaLast'].includes(x.key)).length]
    ]},'Jika kamu melanjutkan:',{list:[
      'Data di perangkat ini yang tidak ada di file tetap disimpan.',
      'Data yang sama (bookmark, posisi baca, pengaturan, status dan progres baca kisah dan kajian, progres SBS per tanggal) diganti dengan isi file. Kisah yang sudah dibaca bisa kembali menjadi belum dibaca.',
      'Bookmark yang pernah kamu hapus, tetapi ada di file, akan muncul lagi.'
    ]}],[{label:'Batal'},{label:'Restore',primary:true,run:()=>applyRestore(data)}]);
  }
  $('#backup-button').addEventListener('click',()=>{
    // Layar HP: Restore ikut dipilih dari tombol Backup di Beranda.
    if(!matchMedia('(max-width:700px)').matches){backup();return;}
    openDialog('Backup & Restore',['Simpan data ke file, atau pulihkan dari file backup.'],[{label:'Batal'},{label:'Restore',run:askRestoreFile},{label:'Backup',primary:true,run:backup}]);
  });
  // Skin: disimpan di localStorage agar bisa diterapkan sebelum halaman tampil.
  const SKINS={'dark-emerald':'Dark Emerald',neo:'Neo Brutalism'};
  function currentSkin(){return document.documentElement.dataset.skin==='neo'?'neo':'dark-emerald'}
  function applySkin(key){
    if(key==='neo')document.documentElement.dataset.skin='neo';else delete document.documentElement.dataset.skin;
    $('meta[name=theme-color]').content=key==='neo'?'#f1f1ef':'#06251b';
    $('#skin-select').value=currentSkin();
    try{localStorage.setItem('ri-skin',currentSkin())}catch(_){toast('Skin tidak dapat disimpan.')}
  }
  $('#skin-select').value=currentSkin();
  $('#skin-select').addEventListener('change',e=>applySkin(e.target.value));
  function chooseSkin(){
    openDialog('Skin',['Skin hanya mengubah latar, gaya kartu, dan warna.'],[{label:'Batal'},...Object.entries(SKINS).map(([key,name])=>({label:(key===currentSkin()?'✓ ':'')+name,primary:key===currentSkin(),run:()=>applySkin(key)}))]);
    dialog.querySelector('.ri-dialog-actions').style.flexWrap='wrap';
  }
  // Halaman Option (layar HP). Ringkasan "Apa yang baru" diambil dari CATATAN.md.
  // Label: f = Fitur baru, p = Perbaikan, s = Skin (maksimal dua). Aturan di CATATAN.md.
  const NEWS=[
    ['p','v28h — Pencarian Ruang Cerita hanya mencari judul dan isi kisah, tidak lagi teks sumber.'],
    ['p','v28g — Pencarian di Ruang Sains kini mencakup isi kajian, bukan judul saja.'],
    ['p','v28f — Daftar Kisah 25 Nabi dirapikan: lebih ringkas, di komputer tiga kolom.'],
    ['p','v28e — Tombol Sebelumnya dan Berikutnya di Hadits dan Tafsir disamakan dengan halaman ayat.'],
    ['f','v28d — Tombol gulir ke paling bawah atau atas kini ada di komputer.'],
    ['p','v28c — Gambar kopi di tombol Traktir Kopi (skin Neo, komputer) dipusatkan.'],
    ['p','v28b — Ikon versi komputer disamakan dengan HP; menu Sains menjadi Ruang Sains.'],
    ['p','v28a — Tombol Unduh selalu ada, gambar lebih seimbang, Copy Text memuat catatan penerjemah.'],
    ['f','v28 — Copy Text dan Share as Image untuk ayat dan hadits.'],
    ['fp','v27 — Tombol Tafsir dan kajian sains di halaman ayat; susunan kontrol baca dirapikan.'],
    ['p','v26b — Back pada popup hanya menutup popup dan tetap di halaman yang sama.'],
    ['p','v26a — Tombol Tutup di Apa yang baru dipindah ke atas dan selalu terlihat.'],
    ['p','v26 — Halaman Option di desktop dirapikan: kartu dua kolom dengan ikon tiap menu.'],
    ['f','v25a — Blok Pandangan Penulis di halaman Sains, bisa disembunyikan.'],
    ['fp','v25 — Kategori Sains menjadi halaman tersendiri; label Hipotesis di daftar dihapus; tombol gulir tidak menimpa ○/✓.'],
    ['fp','v24 — Tombol gulir cepat di HP dan penanda baca Sains; halaman ayat dan Beranda Neo dirapikan.'],
    ['p','v23g — Panel SBS diperjelas; bar SBS di Beranda HP mengikuti level terkunci.'],
    ['p','v23f — Panel SBS dan tombol Share app dirapikan; Back dari Beranda diperbaiki.'],
    ['f','v23e — Progress SBS dan Share app di Akses Cepat (desktop).'],
    ['f','v23d — Penanda sudah dibaca untuk Kisah Lainnya dan Renungan.'],
    ['f','v23c — Lanjutkan membaca dan progres kisah nabi di Ruang Cerita.'],
    ['p','v23b — Lembar Lompat ke ayat memakai kata "surah".'],
    ['f','v23a — Lompat ke ayat di halaman Al-Qur\'an.'],
    ['fp','v23 — Filter Makkiyah dan Madaniyah; halaman Al-Qur\'an dirapikan (Jelajah Acak dan tombol Lanjut baca dilepas).'],
    ['p','v22b — Buka ayat lewat 2:255 tidak mengubah Lanjut baca; tombol × pencarian diseragamkan.'],
    ['fp','v22a — Cari ayat dengan format 2:255; tombol × ganda di pencarian kisah diperbaiki.'],
    ['fp','v22 — Kontrol baca diseragamkan; Ruang Cerita memakai folder.'],
    ['s','v21 — Skin baru: Neo Brutalism.'],
    ['s','v20 — Persiapan untuk skin baru; tampilan tidak berubah.'],
    ['f','v19 — Menu Option di desktop dan kontak privasi lewat GitHub Issues.'],
    ['p','v18e — Daftar Ayat Pilihan diperbarui.'],
    ['fp','v18d — Jelajah Acak dan lebih banyak Ayat Pilihan.'],
    ['p','v18c — Tombol Acak tidak mengulang sebelum semua tampil.'],
    ['p','v18b — Kartu Kajian Sains Pilihan dirapikan.'],
    ['s','v18a — Panel Skin di Beranda desktop.'],
    ['fp','v18 — Beranda desktop dirapikan, ada Kajian Sains Pilihan.'],
    ['p','v17b — Tautan privasi di desktop dan teks privasi diperjelas.'],
    ['p','v17a — Pemeriksaan halaman Kebijakan Privasi.'],
    ['f','v17 — Halaman Kebijakan Privasi.'],
    ['f','v16 — Keterangan transkrip terjemahan di About.'],
    ['f','v15 — Splash, intro, dan halaman About.'],
    ['f','v14 — Halaman Option baru dan tombol bagikan.'],
    ['p','v13 — Beranda di HP dibuat seperti aplikasi Android.'],
    ['f','v12 — Sehari Bersama Sunnah: checklist, poin, dan backup progres.'],
    ['f','v11 — Tombol Traktir Kopi.'],
    ['f','v10 — Pencarian dari Beranda.'],
    ['f','v8–v9 — Hadits Bukhari dan Muslim.'],
    ['f','v7 — Ruang Sains, Kisah Lainnya, dan Renungan.'],
    ['p','v6 — Backup dan Restore lebih jelas.']
  ];
  function showAbout(on){
    $('#more-page').classList.toggle('about',on);
    const version=document.querySelector('[data-app-version]').textContent.replace('Versi ','');
    $('[data-about-version]').textContent=version;window.scrollTo(0,0);
  }
  $('#about-back').addEventListener('click',()=>history.back());
  // Daftar pilihan dalam popup; pilihan dijalankan sesudah popup tertutup.
  window.RIChoose=(title,items,pick)=>{
    openDialog(title,[],[{label:'Batal'}]);
    const dialog=$('#ri-dialog'),list=document.createElement('div');list.className='ri-choices';
    items.forEach(item=>{const b=document.createElement('button');b.type='button';b.className='ri-dialog-secondary';b.textContent=item.title;b.addEventListener('click',()=>window.RIModal.closeThen(dialog,()=>pick(item)));list.append(b);});
    dialog.querySelector('.ri-dialog-actions').before(list);
  };
  window.addEventListener('popstate',e=>showAbout(!!e.state?.riAbout));
  document.addEventListener('click',e=>{if(e.target.closest('[data-page]'))showAbout(false)});
  // Kembali dari halaman privasi: buka About lagi, dengan Option sebagai halaman sebelumnya.
  window.addEventListener('load',()=>{
    if((location.hash!=='#about'&&!history.state?.riAbout))return;
    if(!history.state?.riAbout){history.replaceState({riPage:'more'},'','#more');history.pushState({riPage:'more',riAbout:true},'','#more');}
    navigate('more',true);showAbout(true);
  });
  // Privasi di desktop: lapisan di atas halaman yang sedang dibuka, sehingga Kembali tepat ke tempat asal.
  function openPrivacy(e){
    e.preventDefault();if($('#privacy-layer'))return;
    const layer=document.createElement('iframe');layer.id='privacy-layer';layer.title='Kebijakan Privasi';layer.src='./privacy.html';
    document.body.append(layer);history.pushState({...history.state,riPrivacy:true},'');
  }
  $('.sidebar-privacy').addEventListener('click',openPrivacy);
  // Di desktop, tautan privasi dalam About juga dibuka sebagai lapisan.
  $('#about-view a[href="./privacy.html"]').addEventListener('click',e=>{if(!matchMedia('(max-width:700px)').matches)openPrivacy(e)});
  // Capture: menutup lapisan tanpa memicu navigasi halaman di bawahnya.
  window.addEventListener('popstate',e=>{const layer=$('#privacy-layer');if(layer){layer.remove();e.stopImmediatePropagation();}},true);
  $('#home-share').addEventListener('click',()=>shareApp());
  async function shareApp(){
    const url=location.origin+location.pathname;
    if(navigator.share){try{await navigator.share({title:'Ruang Ilmu',url});return;}catch(e){if(e.name==='AbortError')return;}}
    openDialog('Salin link',[url],[{label:'Tutup'},{label:'Salin link',primary:true,run:()=>{(navigator.clipboard?navigator.clipboard.writeText(url):Promise.reject()).then(()=>toast('Link disalin.'),()=>toast('Link tidak dapat disalin.'))}}]);
  }
  $$('[data-option]').forEach(b=>b.addEventListener('click',e=>{
    const act=b.dataset.option;
    if(act==='news'){openDialog('Apa yang baru',[{news:NEWS}],[{label:'Tutup',primary:true}]);$('#ri-dialog .ri-news').scrollTop=0;}
    else if(act==='share')shareApp();
    else if(act==='skin')chooseSkin();
    else if(act==='intro')window.RIIntro.replay();
    else if(act==='privacy')openPrivacy(e);
    else if(act==='about'){history.pushState({riPage:'more',riAbout:true},'','#more');showAbout(true);}
    else toast('Segera hadir');
  }));
$('#more-backup').addEventListener('click',backup);$('#restore-button').addEventListener('click',askRestoreFile);$('#more-restore').addEventListener('click',askRestoreFile);$('#restore-file').addEventListener('change',e=>{if(e.target.files[0])restore(e.target.files[0]);e.target.value=''})
  window.addEventListener('popstate',e=>{if(e.state?.riPage&&!e.state?.riQuran){if(state.page==='story')pauseKisahTimer();navigate(e.state.riPage,true)}});
  $('#home-search').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.value.trim())toast('Pencarian akan tersedia setelah fitur konten diaktifkan.')});
  loadVerses();loadPrefs();
  // ===== Tahap 1D: Kisah Nabi (sumber Markdown Android v202d) =====
  const KISAH_BASE='./assets/kisah_nabi/';
  async function loadKisahIndex(){if(state.kisahIndex)return state.kisahIndex;const r=await fetch(KISAH_BASE+'index.json');if(!r.ok)throw new Error('Indeks kisah tidak tersedia');const data=await r.json();const category=(data.categories||[]).find(x=>x.id==='para_nabi');if(!category)throw new Error('Kategori Para Nabi tidak ditemukan');const list=(category.folders||[]).map(folder=>({...folder,articles:(folder.articles||[]).map(a=>({...a,folderId:folder.id,folderTitle:folder.title})).sort((a,b)=>a.order-b.order)})).sort((a,b)=>a.order-b.order);state.kisahIndex=list;return list;}
  async function getKisahRead(id){const d=await db();return new Promise((resolve,reject)=>{const r=d.transaction('kisahRead').objectStore('kisahRead').get(id);r.onsuccess=()=>resolve(!!r.result?.read);r.onerror=()=>reject(r.error)});}
  async function listKisahRead(){const d=await db();return new Promise((resolve,reject)=>{const r=d.transaction('kisahRead').objectStore('kisahRead').getAll();r.onsuccess=()=>resolve(r.result||[]);r.onerror=()=>reject(r.error)});}
  async function setKisahRead(id,read){const d=await db();return new Promise((resolve,reject)=>{const tx=d.transaction('kisahRead','readwrite'),store=tx.objectStore('kisahRead');store.put({id,read:!!read,updatedAt:new Date().toISOString()});store.delete('progress:'+id);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error)});}
  async function renderKisahList(keepScroll=true){pauseKisahTimer();$('#kisah-list-view').hidden=false;$('#kisah-reader-view').hidden=true;const box=$('#kisah-list');box.innerHTML='<p class="muted">Memuat kisah…</p>';try{const list=await loadKisahIndex();const cerita=history.state?.riCerita||null,searching=!!state.kisahQuery.trim();if(cerita!=='nabi'||searching)state.kisahFolder=null;showCerita(cerita,searching,list);const statuses=await listKisahRead();const readMap=new Map(statuses.map(x=>[x.id,!!x.read]));await showCeritaTop(!cerita&&!searching,list,readMap);const query=state.kisahQuery.trim().toLocaleLowerCase('id');if(query){await Promise.all(list.flatMap(f=>f.articles).map(async a=>{if(state.kisahSearchText[a.id]===undefined){try{state.kisahSearchText[a.id]=await (await fetch(KISAH_BASE+a.file)).text()}catch(_){state.kisahSearchText[a.id]=''}}}));}const matches=a=>!query||(a.title+' '+(state.kisahSearchText[a.id]||'')).toLocaleLowerCase('id').includes(query);window.RISains?.cerita();const folder=state.kisahFolder?list.find(x=>x.id===state.kisahFolder):null;let entries;if(folder){entries=folder.articles.filter(matches).map(a=>({type:'article',article:a}));}else{entries=list.filter(f=>f.articles.some(matches)).map(f=>f.articles.length===1?({type:'article',article:f.articles[0]}):({type:'folder',folder:f}));}const allArticles=list.flatMap(x=>x.articles);$('#kisah-count').textContent=folder?`${entries.length} bagian`:`${entries.length} dari ${list.length} nabi`;$('#kisah-read-count').textContent=`${allArticles.filter(a=>readMap.get(a.id)).length} dari ${allArticles.length} artikel dibaca`;const back=folder?'<button class="quran-back kisah-folder-back" type="button" data-kisah-folders-back>← Daftar 25 Nabi</button>':'';box.innerHTML=back+(entries.length?entries.map((entry,i)=>{if(entry.type==='article'){const a=entry.article;return `<div class="kisah-row"><button class="kisah-item" type="button" data-kisah-open="${safeText(a.id)}"><span class="kisah-item-number">${i+1}</span><span class="kisah-item-copy"><strong>${safeText(a.title)}</strong></span></button><button class="kisah-status-button ${readMap.get(a.id)?'is-read':''}" type="button" data-kisah-toggle-read="${safeText(a.id)}" aria-label="${readMap.get(a.id)?'Tandai belum dibaca':'Tandai sudah dibaca'}" title="${readMap.get(a.id)?'Tandai belum dibaca':'Tandai sudah dibaca'}">${readMap.get(a.id)?'✓':'○'}</button></div>`;}const f=entry.folder;const done=f.articles.length>0&&f.articles.every(a=>readMap.get(a.id));return `<div class="kisah-row"><button class="kisah-item" type="button" data-kisah-folder="${safeText(f.id)}"><span class="kisah-item-number">${i+1}</span><span class="kisah-item-copy"><strong>${safeText(f.title)}</strong><small>${f.articles.length} bagian kisah</small></span><span class="kisah-folder-chevron" aria-hidden="true">›</span></button><button class="kisah-status-button ${done?'is-read':''}" type="button" data-kisah-toggle-folder="${safeText(f.id)}" aria-label="${done?'Tandai semua belum dibaca':'Tandai semua sudah dibaca'}" title="${done?'Tandai semua belum dibaca':'Tandai semua sudah dibaca'}">${done?'✓':'○'}</button></div>`;}).join(''):'<p class="muted">Tidak ada di Kisah 25 Nabi.</p>');$('#kisah-search').value=state.kisahQuery;if(keepScroll)window.scrollTo(0,state.kisahListScroll);else window.scrollTo(0,0);}catch(e){box.innerHTML='<p class="muted">Daftar kisah tidak dapat dimuat.</p>';console.error(e)}}
  // Cerita terakhir dibuka (settings 'ceritaLast'). Posisi = bagian naskah yang sudah tergulir, 0..1,
  // supaya tetap cocok bila ukuran huruf atau layar berbeda. Tidak menyentuh Lanjut baca Al-Qur'an.
  let lastStory, tracked=null, lastTimer=null, lastDirty=false;
  const readLast=async()=>{if(lastStory===undefined){try{lastStory=await window.RIStore.read('ceritaLast')||null}catch(_){return null}}return lastStory};
  const flushLast=()=>{clearTimeout(lastTimer);if(!lastDirty)return;lastDirty=false;putSettings([{key:'ceritaLast',value:lastStory}]).catch(console.error)};
  function noteLast(){
    if(!tracked||!tracked.el.offsetParent)return;
    const top=tracked.el.getBoundingClientRect().top+window.scrollY, at=Math.min(1,Math.max(0,(window.scrollY-top)/Math.max(1,tracked.el.offsetHeight)));
    lastStory={kind:tracked.kind,id:tracked.id,title:tracked.title,at};lastDirty=true;clearTimeout(lastTimer);lastTimer=setTimeout(flushLast,300);
  }
  function seek(el,at){
    if(!(at>0))return;
    const go=()=>window.scrollTo({top:el.getBoundingClientRect().top+window.scrollY+at*el.offsetHeight,behavior:'instant'});
    go();let moved=false;const mark=()=>{moved=true};['wheel','touchstart','keydown'].forEach(n=>window.addEventListener(n,mark,{once:true,passive:true}));
    // Gambar yang baru termuat mengubah tinggi naskah: sesuaikan lagi selama pembaca belum menggulir.
    el.querySelectorAll('img').forEach(i=>{if(!i.complete)i.addEventListener('load',()=>{if(!moved&&el.offsetParent)go()},{once:true})});
  }
  window.RICerita={stop:()=>{tracked=null},track:(kind,id,title,el)=>{tracked={kind,id:String(id),title,el};noteLast()},seek};
  window.addEventListener('scroll',noteLast,{passive:true});
  window.addEventListener('pagehide',flushLast);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)flushLast()});
  $('#cerita-last').addEventListener('click',async()=>{
    const last=await readLast();if(!last)return;
    state.kisahListScroll=window.scrollY;
    if(last.kind==='nabi'){openKisahArticle(last.id,last.at||0);return;}
    await window.RISains?.open(last.id);
    const el=$('#artikel-content');if(el.offsetParent)seek(el,last.at);
  });
  async function showCeritaTop(top,list,readMap){
    const last=await readLast();
    $('#cerita-top').hidden=!top;
    $('#cerita-last').hidden=!last;
    if(last)$('#cerita-last-title').textContent=last.title;
    // Satu nabi terhitung bila semua bagiannya sudah ditandai dibaca.
    const done=list.filter(f=>f.articles.length&&f.articles.every(a=>readMap.get(a.id))).length,bar=$('#cerita-progress');
    $('#cerita-progress-text').textContent=`${done} dari ${list.length} nabi sudah dibaca`;
    bar.setAttribute('aria-valuemax',list.length);bar.setAttribute('aria-valuenow',done);
    bar.firstElementChild.style.width=`${100*done/list.length}%`;
  }
  // Tingkat atas Ruang Cerita berisi tiga folder; folder yang dibuka dicatat di history.
  function showCerita(folder,searching,list){
    const top=!folder&&!searching,nabi=searching||folder==='nabi';
    $('#cerita-folders').hidden=!top;
    $('#cerita-back').hidden=!folder||searching||!!state.kisahFolder;
    for(const s of ['.cerita-nabi-title','.kisah-list-meta','#kisah-list'])$(s).hidden=!nabi;
    const rows=[['nabi','Kisah 25 Nabi',`${list.length} nabi`],['kisahLainnya','Kisah Lainnya',''],['renungan','Renungan','']];
    $('#cerita-folders').innerHTML=rows.map(([key,title,count],i)=>`<div class="kisah-row"><button class="kisah-item" type="button" data-cerita="${key}"><span class="kisah-item-number">${i+1}</span><span class="kisah-item-copy"><strong>${title}</strong><small ${count?'':`data-cerita-count="${key}"`}>${count}</small></span><span class="kisah-folder-chevron" aria-hidden="true">›</span></button></div>`).join('');
  }
  $('#cerita-folders').addEventListener('click',e=>{const b=e.target.closest('[data-cerita]');if(!b)return;history.pushState({riPage:'story',riCerita:b.dataset.cerita},'','#story');state.kisahFolder=null;renderKisahList(false);});
  $('#cerita-back').addEventListener('click',()=>history.back());
  $('#cerita-lain').addEventListener('click',e=>{if(e.target.closest('[data-artikel]'))state.kisahListScroll=window.scrollY;},true);
  function kisahInline(s){return safeText(s).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/\*(.+?)\*/g,'<em>$1</em>').replace(/`([^`]+)`/g,'<code>$1</code>');}
  function kisahMarkdown(md){const lines=md.replace(/\r/g,'').split('\n');let out='',para=[],list=[];const flushP=()=>{if(para.length){out+='<p>'+kisahInline(para.join(' '))+'</p>';para=[]}};const flushL=()=>{if(list.length){out+='<ul>'+list.map(x=>'<li>'+kisahInline(x)+'</li>').join('')+'</ul>';list=[]}};for(const raw of lines){const line=raw.trim();if(!line){flushP();flushL();continue;}if(/^---+$/.test(line)){flushP();flushL();out+='<hr>';continue;}const h=line.match(/^(#{1,3})\s+(.*)$/);if(h){flushP();flushL();out+=`<h${h[1].length}>${kisahInline(h[2])}</h${h[1].length}>`;continue;}if(/^[-*]\s+/.test(line)){flushP();list.push(line.replace(/^[-*]\s+/,''));continue;}flushL();para.push(line);}flushP();flushL();return out;}
  async function openKisahArticle(id,at,resume=at!==undefined){window.RICerita.stop();const list=await loadKisahIndex();const article=list.flatMap(x=>x.articles).find(x=>x.id===id);if(!article){toast('Kisah tidak ditemukan.');return;}if(state.page!=='story')navigate('story');const sourceFolder=list.find(f=>f.id===article.folderId);if(sourceFolder&&sourceFolder.articles.length>1)state.kisahFolder=sourceFolder.id;else state.kisahFolder=null;state.kisahListScroll=window.scrollY;state.kisahCurrent=article;pauseKisahTimer();const r=await fetch(KISAH_BASE+article.file);if(!r.ok){toast('Naskah kisah tidak dapat dimuat.');return;}const md=await r.text();$('#kisah-list-view').hidden=true;$('#kisah-reader-view').hidden=false;$('#kisah-title').textContent=article.title;$('#kisah-source').textContent='Sumber: '+article.sumber;$('#kisah-article').innerHTML=kisahMarkdown(md);const saved=await isBookmarked('kisah',id);const toggle=$('#kisah-bookmark-toggle');toggle.textContent=saved?'★ Tersimpan di Bookmark':'☆ Simpan ke Bookmark';toggle.classList.toggle('saved',saved);if(history.state?.riPage==='story'&&!resume)history.replaceState({...history.state,riCerita:'nabi'},'');history.pushState({riKisah:'reader',id},'','#story/kisah/'+encodeURIComponent(id));window.scrollTo(0,0);seek($('#kisah-article'),at);window.RICerita.track('nabi',id,article.title,$('#kisah-article'));await startKisahTimer(article.id,$('#kisah-article'),'Kisah');}
  async function startKisahTimer(key,el,label){stopKisahRead();const token=state.readToken;const progress=(await readKisahProgress(key))||{};const already=await getKisahRead(key);if(token!==state.readToken||already)return;state.kisahReadSession=key;state.kisahReadEl=el;state.kisahReadLabel=label;state.kisahReadMask=progress.mask||0;state.kisahSegmentMs=Array.isArray(progress.segmentMs)?progress.segmentMs.slice(0,20):Array(20).fill(0);while(state.kisahSegmentMs.length<20)state.kisahSegmentMs.push(0);state.kisahActiveMs=progress.activeMs||0;state.kisahQualifiedAt=progress.qualifiedAt??-1;state.kisahLastTick=performance.now();clearInterval(state.kisahTimer);state.kisahTimer=setInterval(tickKisahRead,250);}
  // Menyimpan progres sesi berjalan lalu menutupnya.
  function stopKisahRead(){state.readToken=(state.readToken||0)+1;pauseKisahTimer();state.kisahReadSession=null;}
  // Penanda Kisah Lainnya dan Renungan: disimpan di kisahRead dengan awalan 'artikel:'.
  window.RIBaca={
    start:(id,el,label)=>startKisahTimer('artikel:'+id,el,label).catch(console.error),
    stop:stopKisahRead,
    ids:async()=>new Set((await listKisahRead()).filter(x=>x.read&&x.id.startsWith('artikel:')).map(x=>x.id.slice(8))),
    toggle:async id=>setKisahRead('artikel:'+id,!(await getKisahRead('artikel:'+id)))
  };
  async function readKisahProgress(id){const d=await db();return new Promise((resolve,reject)=>{const r=d.transaction('kisahRead').objectStore('kisahRead').get('progress:'+id);r.onsuccess=()=>resolve(r.result?.progress||null);r.onerror=()=>reject(r.error)});}
  async function saveKisahProgress(){if(!state.kisahReadSession)return;const key=state.kisahReadSession;const progress={mask:state.kisahReadMask,segmentMs:state.kisahSegmentMs,activeMs:state.kisahActiveMs,qualifiedAt:state.kisahQualifiedAt};const d=await db();return new Promise((resolve,reject)=>{const tx=d.transaction('kisahRead','readwrite');tx.objectStore('kisahRead').put({id:'progress:'+key,read:false,progress,updatedAt:new Date().toISOString()});tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error)});}
  async function tickKisahRead(){if(!state.kisahReadSession||document.hidden||!state.kisahReadEl.offsetParent)return;const now=performance.now(),delta=Math.min(1000,Math.max(0,now-state.kisahLastTick));state.kisahLastTick=now;state.kisahActiveMs+=delta;const el=state.kisahReadEl,rect=el.getBoundingClientRect(),height=el.scrollHeight,viewport=window.innerHeight;const pageTop=window.scrollY+rect.top,start=Math.max(0,(window.scrollY-pageTop)/Math.max(1,height)),end=Math.min(1,(window.scrollY+viewport-pageTop)/Math.max(1,height));if(height<=viewport)state.kisahReadMask=(1<<20)-1;else for(let i=0;i<20;i++){if(start<(i+1)/20&&end>i/20){state.kisahSegmentMs[i]+=delta;if(state.kisahSegmentMs[i]>=2000)state.kisahReadMask|=(1<<i);}}const required=Math.max(15000,Math.min(90000,Math.round(el.textContent.length*7.5)));if(state.kisahQualifiedAt<0&&countBits(state.kisahReadMask)>=16&&state.kisahActiveMs>=required)state.kisahQualifiedAt=state.kisahActiveMs;if(state.kisahQualifiedAt>=0&&state.kisahActiveMs-state.kisahQualifiedAt>=5000){const id=state.kisahReadSession;state.kisahReadSession=null;clearInterval(state.kisahTimer);await setKisahRead(id,true);toast(state.kisahReadLabel+' ditandai sudah dibaca.');}else if(Math.floor(state.kisahActiveMs/1000)%3===0)saveKisahProgress().catch(()=>{});}
  function countBits(n){let c=0;while(n){c+=n&1;n>>=1;}return c;}
  function pauseKisahTimer(){if(state.kisahTimer){clearInterval(state.kisahTimer);state.kisahTimer=null;}if(state.kisahReadSession){const now=performance.now();if(state.kisahLastTick)state.kisahActiveMs+=Math.min(1000,Math.max(0,now-state.kisahLastTick));saveKisahProgress().catch(()=>{});}state.kisahLastTick=0;}
  $('#kisah-list').addEventListener('click',async e=>{const back=e.target.closest('[data-kisah-folders-back]');if(back){state.kisahFolder=null;renderKisahList(false);return;}const toggle=e.target.closest('[data-kisah-toggle-read]');if(toggle){const id=toggle.dataset.kisahToggleRead;await setKisahRead(id,!(await getKisahRead(id)));renderKisahList(true);return;}const toggleFolder=e.target.closest('[data-kisah-toggle-folder]');if(toggleFolder){const all=await loadKisahIndex(),folder=all.find(x=>x.id===toggleFolder.dataset.kisahToggleFolder);if(folder){const done=folder.articles.length>0&&await Promise.all(folder.articles.map(a=>getKisahRead(a.id))).then(v=>v.every(Boolean));await Promise.all(folder.articles.map(a=>setKisahRead(a.id,!done)));renderKisahList(true);}return;}const folder=e.target.closest('[data-kisah-folder]');if(folder){state.kisahFolder=folder.dataset.kisahFolder;state.kisahListScroll=window.scrollY;renderKisahList(false);return;}const b=e.target.closest('[data-kisah-open]');if(b){const all=await loadKisahIndex();const a=all.flatMap(x=>x.articles).find(x=>x.id===b.dataset.kisahOpen);if(a&&a.articles?.length>1)state.kisahFolder=a.folderId;openKisahArticle(b.dataset.kisahOpen);}});
  $('#kisah-search').addEventListener('input',e=>{state.kisahQuery=e.target.value;renderKisahList(false)});
  $('#kisah-back-list').addEventListener('click',()=>history.back());
  $('#kisah-bookmark-toggle').addEventListener('click',async()=>{if(!state.kisahCurrent)return;const a=state.kisahCurrent;if(await isBookmarked('kisah',a.id)){await deleteBookmark('kisah',a.id);toast('Bookmark dihapus.');}else{await saveBookmark('kisah',a.id,'Kisah Nabi • '+a.title);toast('Kisah disimpan ke Bookmark.');}const saved=await isBookmarked('kisah',a.id);$('#kisah-bookmark-toggle').textContent=saved?'★ Tersimpan di Bookmark':'☆ Simpan ke Bookmark';$('#kisah-bookmark-toggle').classList.toggle('saved',saved);});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseKisahTimer();else if(state.kisahReadSession&&state.kisahReadEl.offsetParent){clearInterval(state.kisahTimer);state.kisahLastTick=performance.now();state.kisahTimer=setInterval(tickKisahRead,250);}});
  window.addEventListener('pagehide',pauseKisahTimer);
  window.addEventListener('popstate',e=>{if(e.state?.riKisah==='reader'){pauseKisahTimer();$('#kisah-reader-view').hidden=true;$('#kisah-list-view').hidden=false;state.kisahCurrent=null;renderKisahList(true);}else if(e.state?.riPage==='story'){pauseKisahTimer();state.kisahCurrent=null;renderKisahList(true);}});

  // Beranda yang baru dimuat harus tercatat di riwayat, supaya Back dari kartu/menu kembali ke sini.
  // Hash yang dipulihkan sendiri saat muat (Al-Qur'an, Bookmark, About) dibiarkan.
  if(!history.state?.riAbout&&!/^#(quran|bookmark|about)\b/.test(location.hash))history.replaceState({riPage:'home'},'',location.pathname+location.search);

  // Tombol gulir cepat (HP dan komputer), seperti APK: ke paling bawah, lalu berubah menjadi ke atas.
  {
    const fab=$('#scroll-fab');let queued=false;
    const atBottom=()=>window.scrollY+window.innerHeight>=document.documentElement.scrollHeight-80;
    const update=()=>{
      queued=false;
      const long=document.documentElement.scrollHeight>window.innerHeight*1.5;
      // Di daftar yang punya ○/✓ tombol diletakkan di tengah, dengan ruang kosong di akhir daftar.
      const center=long&&[...document.querySelectorAll('.page.active .kisah-status-button')].some(el=>el.offsetParent);
      fab.classList.toggle('center',center);document.body.classList.toggle('fab-center',center);
      fab.hidden=!long;if(!long)return;
      // Posisi tengah mengikuti area konten (di komputer ada sidebar di kiri).
      const area=$('.main-content').getBoundingClientRect();
      fab.style.left=center?area.left+area.width/2+'px':'';
      const up=atBottom();fab.classList.toggle('up',up);fab.setAttribute('aria-label',up?'Ke paling atas':'Ke paling bawah');
      // Naik di atas navigasi bawah dan tombol sticky yang sedang tampil.
      let gap=14;
      [...document.querySelectorAll('.bottom-nav,.quran-verse-nav')].map(el=>el.getBoundingClientRect()).filter(r=>r.height&&r.top<window.innerHeight&&r.bottom>0).sort((a,b)=>b.top-a.top).forEach(r=>{if(r.bottom>window.innerHeight-gap-48&&r.top<window.innerHeight-gap)gap=window.innerHeight-r.top+12;});
      fab.style.bottom=gap+'px';
    };
    const queue=()=>{if(!queued){queued=true;requestAnimationFrame(update);}};
    fab.addEventListener('click',()=>window.scrollTo({top:atBottom()?0:document.documentElement.scrollHeight,behavior:'smooth'}));
    window.addEventListener('scroll',queue,{passive:true});window.addEventListener('resize',queue);
    new ResizeObserver(queue).observe(document.body);
    new MutationObserver(queue).observe($('.main-content'),{subtree:true,childList:true,attributes:true,attributeFilter:['class','hidden']});
  }

  if('serviceWorker' in navigator && location.protocol!=='file:'){window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(err=>console.warn('Service worker:',err)))}
})();
