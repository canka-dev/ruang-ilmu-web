(() => {
  'use strict';
  const $ = (selector, root=document) => root.querySelector(selector);
  const state = {
    index:null, currentSurah:null, groups:[], currentGroup:0, fontSize:18,
    loaded:new Map(), initialized:false, requestId:0, active:false
  };
  const BASE = './assets/tafsir/';

  async function loadIndex(){
    if(state.index) return state.index;
    const response = await fetch('./assets/quran/index.json');
    if(!response.ok) throw new Error('Indeks surah tidak tersedia');
    state.index = await response.json();
    return state.index;
  }
  function escapeText(value){
    return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }
  function renderSurahList(query){
    const list = $('#tafsir-surah-list'); if(!list || !state.index) return;
    const q = (query ?? $('#tafsir-search')?.value ?? '').trim().toLocaleLowerCase('id');
    const rows = state.index.filter(s => !q || s.name.toLocaleLowerCase('id').includes(q) || String(s.number)===q);
    list.innerHTML = rows.length ? rows.map(s => `<button class="tafsir-surah-item" type="button" data-tafsir-surah="${s.number}"><span class="tafsir-surah-no">${s.number}</span><span><strong>${escapeText(s.name)}</strong><small>${s.verseCount} ayat</small></span></button>`).join('') : '<p class="muted">Surah tidak ditemukan.</p>';
  }
  function parseGroups(data){
    const groups=[];
    for(const [key,value] of Object.entries(data)){
      if(!value || typeof value!=='object' || typeof value.text!=='string') continue;
      const keys=Array.isArray(value.ayah_keys)&&value.ayah_keys.length ? value.ayah_keys : [key];
      const nums=keys.map(k=>Number(String(k).split(':')[1])).filter(Number.isFinite);
      groups.push({key,keys,start:Math.min(...nums),end:Math.max(...nums),text:value.text});
    }
    groups.sort((a,b)=>a.start-b.start);
    return groups;
  }
  function safeTafsirHTML(html){
    const parsed=new DOMParser().parseFromString(String(html),'text/html');
    const allowed=new Set(['P','DIV','SPAN','EM','STRONG','B','I','BR','BLOCKQUOTE','UL','OL','LI','H1','H2','H3','HR']);
    const walk=node=>{
      [...node.childNodes].forEach(child=>{
        if(child.nodeType===Node.ELEMENT_NODE){
          if(!allowed.has(child.tagName)){child.replaceWith(document.createTextNode(child.textContent||''));return;}
          [...child.attributes].forEach(attr=>{
            if(!['class','lang','dir'].includes(attr.name.toLowerCase())) child.removeAttribute(attr.name);
          });
          walk(child);
        } else if(child.nodeType!==Node.TEXT_NODE){child.remove();}
      });
    };
    walk(parsed.body);
    return parsed.body.innerHTML;
  }
  function groupLabel(group){return group.start===group.end?`Ayat ${group.start}`:`Ayat ${group.start}–${group.end}`;}
  function showList(){
    $('#tafsir-reader-view').hidden=true;
    $('#tafsir-list-view').hidden=false;
    renderSurahList($('#tafsir-search')?.value || '');
    window.scrollTo({top:0,behavior:'instant'});
  }
  function showLoading(surah){
    $('#tafsir-list-view').hidden=true;
    $('#tafsir-reader-view').hidden=false;
    $('#tafsir-title').textContent=surah.name;
    $('#tafsir-range').textContent='Memuat data tafsir…';
    $('#tafsir-content').innerHTML='<p class="muted" role="status">Memuat tafsir surah…</p>';
    $('#tafsir-ayah-picker').replaceChildren();
    $('#tafsir-prev').disabled=true;
    $('#tafsir-next').disabled=true;
    $('#tafsir-retry').hidden=true;
  }
  function showLoadError(surah, message){
    $('#tafsir-title').textContent=surah.name;
    $('#tafsir-range').textContent='Data belum tersedia';
    $('#tafsir-content').innerHTML=`<p class="muted" role="alert">${escapeText(message)}</p>`;
    $('#tafsir-retry').hidden=false;
    $('#tafsir-prev').disabled=true;
    $('#tafsir-next').disabled=true;
  }
  function renderGroup(){
    const group=state.groups[state.currentGroup]; if(!group) return;
    $('#tafsir-title').textContent=state.currentSurah.name;
    $('#tafsir-range').textContent=`Kelompok tafsir · ${groupLabel(group)}`;
    $('#tafsir-content').innerHTML=safeTafsirHTML(group.text);
    $('#tafsir-content').style.fontSize=state.fontSize+'px';
    $('#tafsir-ayah-picker').innerHTML=state.groups.map((g,i)=>`<button type="button" data-tafsir-group="${i}" class="${i===state.currentGroup?'active':''}" aria-pressed="${i===state.currentGroup}">${groupLabel(g)}</button>`).join('');
    $('#tafsir-prev').disabled=state.currentGroup===0;
    $('#tafsir-next').disabled=state.currentGroup===state.groups.length-1;
    $('#tafsir-retry').hidden=true;
    $('#tafsir-list-view').hidden=true; $('#tafsir-reader-view').hidden=false;
  }
  async function openSurah(number, {pushHistory=true, ayah=0}={}){
    $('#tafsir-back').textContent=history.state?.riFrom==='search'?'‹ Hasil pencarian':'‹ Daftar surah';
    const surah=state.index?.find(s=>s.number===number); if(!surah) return;
    const requestId=++state.requestId;
    state.active=true;
    state.currentSurah=surah;
    if(pushHistory) history.pushState({...(history.state||{}),riPage:'tafsir',riTafsir:'reader',riSurah:number},'',`#tafsir/${number}`);
    showLoading(surah);
    try{
      let data=state.loaded.get(number);
      if(!data){
        const response=await fetch(`${BASE}${number}.json`);
        if(!response.ok) throw new Error(`Gagal mengunduh data (HTTP ${response.status}).`);
        data=await response.json();
        if(!data || typeof data!=='object') throw new Error('Format data tafsir tidak valid.');
        state.loaded.set(number,data);
      }
      if(requestId!==state.requestId || !state.active || document.querySelector('#tafsir-page')?.classList.contains('active')===false) return;
      const groups=parseGroups(data);
      if(!groups.length) throw new Error('Kelompok tafsir tidak ditemukan.');
      state.currentSurah=surah; state.groups=groups; state.currentGroup=Math.max(0,groups.findIndex(g=>ayah>=g.start&&ayah<=g.end));
      renderGroup();
      window.scrollTo({top:0,behavior:'instant'});
    }catch(error){
      if(requestId!==state.requestId || !state.active) return;
      showLoadError(surah,'Data tafsir gagal dimuat. Periksa koneksi atau coba lagi.');
      console.error('Tafsir:',error);
    }
  }
  async function init(){
    state.requestId++; // batalkan pemuatan surah yang masih berjalan
    state.active=true;
    $('#tafsir-list-view').hidden=false; $('#tafsir-reader-view').hidden=true;
    try{await loadIndex(); if(!state.active)return; renderSurahList($('#tafsir-search')?.value||''); state.initialized=true;}
    catch(error){
      if(!state.active)return;
      $('#tafsir-surah-list').innerHTML='<p class="muted" role="alert">Daftar surah gagal dimuat. Muat ulang halaman untuk mencoba lagi.</p>';
      console.error('Tafsir index:',error);
    }
  }
  function leave(){state.active=false;state.requestId++;}
  function returnToList(){
    if(history.state?.riTafsir==='reader'){history.back();return;}
    leave(); showList();
  }
  window.RITafsir={open:async(number,ayah)=>{
    try{await loadIndex();}catch(error){console.error(error);return;}
    history.pushState({riPage:'tafsir',riTafsir:'reader',riSurah:number,riAyah:ayah,riFrom:'search'},'',`#tafsir/${number}`);
    window.RINavigate('tafsir');
    openSurah(number,{pushHistory:false,ayah});
  }};
  window.initTafsirReader=init;
  window.leaveTafsirReader=leave;
  $('#tafsir-search')?.addEventListener('input',e=>renderSurahList(e.target.value));
  $('#tafsir-surah-list')?.addEventListener('click',e=>{const button=e.target.closest('[data-tafsir-surah]');if(button)openSurah(Number(button.dataset.tafsirSurah));});
  $('#tafsir-ayah-picker')?.addEventListener('click',e=>{const button=e.target.closest('[data-tafsir-group]');if(button){state.currentGroup=Number(button.dataset.tafsirGroup);renderGroup();}});
  $('#tafsir-prev')?.addEventListener('click',()=>{if(state.currentGroup>0){state.currentGroup--;renderGroup();window.scrollTo({top:0,behavior:'smooth'});}});
  $('#tafsir-next')?.addEventListener('click',()=>{if(state.currentGroup<state.groups.length-1){state.currentGroup++;renderGroup();window.scrollTo({top:0,behavior:'smooth'});}});
  $('#tafsir-back')?.addEventListener('click',returnToList);
  $('#tafsir-retry')?.addEventListener('click',()=>{if(state.currentSurah) openSurah(state.currentSurah.number,{pushHistory:false});});
  $('#tafsir-font-down')?.addEventListener('click',()=>{state.fontSize=Math.max(14,state.fontSize-1);$('#tafsir-content').style.fontSize=state.fontSize+'px';});
  $('#tafsir-font-up')?.addEventListener('click',()=>{state.fontSize=Math.min(30,state.fontSize+1);$('#tafsir-content').style.fontSize=state.fontSize+'px';});
  window.addEventListener('popstate',e=>{
    if(e.state?.riTafsir==='reader'){
      const number=Number(e.state.riSurah);
      if(state.active && number) openSurah(number,{pushHistory:false,ayah:e.state.riAyah});
    } else if(state.active && document.querySelector('#tafsir-page')?.classList.contains('active')){
      leave(); showList();
    }
  });
})();