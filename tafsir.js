(() => {
  'use strict';
  const $ = (selector, root=document) => root.querySelector(selector);
  const state = { index:null, currentSurah:null, groups:[], currentGroup:0, fontSize:18, loaded:new Map(), initialized:false };
  const BASE = './assets/tafsir/';
  const ATTRIBUTION = 'Sumber: QuranEnc.com · Tafsir As-Sa\'di bahasa Indonesia · V1.0.0';

  async function loadIndex(){
    if(state.index) return state.index;
    const response = await fetch('./assets/quran/index.json');
    if(!response.ok) throw new Error('Indeks surah tidak tersedia');
    state.index = await response.json();
    return state.index;
  }
  function renderSurahList(query=''){
    const list = $('#tafsir-surah-list'); if(!list || !state.index) return;
    const q = query.trim().toLocaleLowerCase('id');
    const rows = state.index.filter(s => !q || s.name.toLocaleLowerCase('id').includes(q) || String(s.number)===q);
    list.innerHTML = rows.length ? rows.map(s => `<button class="tafsir-surah-item" type="button" data-tafsir-surah="${s.number}"><span class="tafsir-surah-no">${s.number}</span><span><strong>${escapeText(s.name)}</strong><small>${s.verseCount} ayat</small></span></button>`).join('') : '<p class="muted">Surah tidak ditemukan.</p>';
  }
  function escapeText(value){return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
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
  function renderGroup(){
    const group=state.groups[state.currentGroup]; if(!group) return;
    const surah=state.currentSurah;
    $('#tafsir-title').textContent=surah.name;
    $('#tafsir-range').textContent=`Kelompok tafsir · ${groupLabel(group)}`;
    $('#tafsir-content').innerHTML=safeTafsirHTML(group.text);
    $('#tafsir-content').style.fontSize=state.fontSize+'px';
    $('#tafsir-ayah-picker').innerHTML=state.groups.map((g,i)=>`<button type="button" data-tafsir-group="${i}" class="${i===state.currentGroup?'active':''}" aria-pressed="${i===state.currentGroup}">${groupLabel(g)}</button>`).join('');
    $('#tafsir-prev').disabled=state.currentGroup===0;
    $('#tafsir-next').disabled=state.currentGroup===state.groups.length-1;
    $('#tafsir-list-view').hidden=true; $('#tafsir-reader-view').hidden=false;
  }
  async function openSurah(number){
    const surah=state.index.find(s=>s.number===number); if(!surah) return;
    $('#tafsir-surah-list').innerHTML='<p class="muted">Memuat tafsir surah…</p>';
    try{
      let data=state.loaded.get(number);
      if(!data){const response=await fetch(`${BASE}${number}.json`);if(!response.ok)throw new Error('File tafsir tidak tersedia');data=await response.json();state.loaded.set(number,data);}
      state.currentSurah=surah; state.groups=parseGroups(data); state.currentGroup=0;
      if(!state.groups.length) throw new Error('Kelompok tafsir tidak ditemukan');
      renderGroup(); window.scrollTo({top:0,behavior:'instant'});
    }catch(error){$('#tafsir-surah-list').innerHTML='<p class="muted">Data tafsir surah ini tidak dapat dimuat. Periksa koneksi, lalu coba lagi.</p>';console.error('Tafsir:',error);}
  }
  async function init(){
    if(state.initialized){$('#tafsir-list-view').hidden=false;$('#tafsir-reader-view').hidden=true;return;}
    try{await loadIndex();renderSurahList();state.initialized=true;}catch(error){state.initialized=false;$('#tafsir-surah-list').innerHTML='<p class="muted">Daftar surah tidak dapat dimuat.</p>';console.error(error);}
  }
  window.initTafsirReader=init;
  $('#tafsir-search')?.addEventListener('input',e=>renderSurahList(e.target.value));
  $('#tafsir-surah-list')?.addEventListener('click',e=>{const button=e.target.closest('[data-tafsir-surah]');if(button)openSurah(Number(button.dataset.tafsirSurah));});
  $('#tafsir-ayah-picker')?.addEventListener('click',e=>{const button=e.target.closest('[data-tafsir-group]');if(button){state.currentGroup=Number(button.dataset.tafsirGroup);renderGroup();}});
  $('#tafsir-prev')?.addEventListener('click',()=>{if(state.currentGroup>0){state.currentGroup--;renderGroup();window.scrollTo({top:0,behavior:'smooth'});}});
  $('#tafsir-next')?.addEventListener('click',()=>{if(state.currentGroup<state.groups.length-1){state.currentGroup++;renderGroup();window.scrollTo({top:0,behavior:'smooth'});}});
  $('#tafsir-back')?.addEventListener('click',()=>{$('#tafsir-reader-view').hidden=true;$('#tafsir-list-view').hidden=false;window.scrollTo({top:0,behavior:'instant'});});
  $('#tafsir-font-down')?.addEventListener('click',()=>{state.fontSize=Math.max(14,state.fontSize-1);$('#tafsir-content').style.fontSize=state.fontSize+'px';});
  $('#tafsir-font-up')?.addEventListener('click',()=>{state.fontSize=Math.min(30,state.fontSize+1);$('#tafsir-content').style.fontSize=state.fontSize+'px';});
})();
