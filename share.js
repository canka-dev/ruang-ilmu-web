// Copy Text dan Share as Image untuk ayat dan hadits. Gambar digambar di perangkat.
// data: {kind, head:[], blocks:[{label,text,notes}], sources:[], name}
window.RIShare=(()=>{
  const FONT='-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,"Geeza Pro","Noto Naskh Arabic",sans-serif';
  const W=1080,H=1920,MIN=1080,X=96,TEXT_W=W-2*X,TOP=250;
  const STYLE={head:[42,600,62],label:[38,700,56],body:[38,400,56],note:[29,400,43],src:[23,400,33]};
  const clean=s=>String(s??'').replace(/\r\n?/g,'\n').trim();
  const font=k=>`${STYLE[k][1]} ${STYLE[k][0]}px ${FONT}`;
  const toast=m=>{const t=document.getElementById('toast');t.textContent=m;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2200);};
  const text=d=>[d.head.join('\n'),...d.blocks.filter(b=>clean(b.text)).map(b=>`${b.label}:\n${clean(b.text)}`+(clean(b.notes)?`\n\nCatatan penerjemah:\n${clean(b.notes)}`:'')),'— Ruang Ilmu'].join('\n\n');

  async function copy(d){
    const value=text(d);
    let ok=false;
    try{await navigator.clipboard.writeText(value);ok=true;}catch{
      const a=document.createElement('textarea');a.value=value;a.readOnly=true;a.style.position='fixed';a.style.opacity='0';
      document.body.append(a);a.select();a.setSelectionRange(0,value.length);ok=document.execCommand('copy');a.remove();
    }
    toast(ok?(d.kind==='Hadis'?'Hadis disalin.':'Ayat disalin.'):'Teks belum dapat disalin.');
  }

  // Bungkus per kata; kata yang lebih lebar dari baris dipecah per huruf, tidak ada yang dibuang.
  function wrap(ctx,value,style){
    ctx.font=font(style);
    const out=[];
    for(const para of clean(value).split('\n')){
      let line='';
      for(const word of para.split(/[ \t]+/).filter(Boolean)){
        const next=line?line+' '+word:word;
        if(ctx.measureText(next).width<=TEXT_W){line=next;continue;}
        if(line)out.push(line);
        line='';
        for(const ch of word){
          if(line&&ctx.measureText(line+ch).width>TEXT_W){out.push(line);line='';}
          line+=ch;
        }
      }
      out.push(line);
    }
    return out.map(t=>({t,style}));
  }

  function layout(ctx,d){
    const lines=d.head.flatMap(h=>wrap(ctx,h,'head'));
    const gap=h=>lines.push({t:'',style:'body',h});
    for(const b of d.blocks){
      if(!clean(b.text))continue;
      gap(44);
      lines.push({t:b.label+':',style:'label',keep:true},...wrap(ctx,b.text,'body'));
      if(clean(b.notes)){gap(22);lines.push({t:'Catatan penerjemah:',style:'note',keep:true},...wrap(ctx,b.notes,'note'));}
    }
    const src=d.sources.flatMap(s=>wrap(ctx,s,'src'));
    const foot=170+src.length*STYLE.src[2];
    const height=l=>l.h??STYLE[l.style][2];
    const split=room=>{
    const pages=[];
    let page=[],used=0;
    lines.forEach((line,i)=>{
      // Label tidak boleh tertinggal sendirian di dasar gambar.
      const need=height(line)+(line.keep&&lines[i+1]?height(lines[i+1]):0);
      if(page.length&&used+need>room){pages.push(page);page=[];used=0;}
      if(!page.length&&!line.t)return;
      page.push(line);used+=height(line);
    });
    pages.push(page);
    return pages;
    };
    // Jumlah gambar tetap seminimal mungkin, lalu isinya diratakan.
    const max=H-TOP-foot;
    let pages=split(max),low=STYLE.head[2],high=max;
    const count=pages.length;
    while(count>1&&low<high){
      const mid=(low+high)>>1,trial=split(mid);
      if(trial.length>count)low=mid+1;else{high=mid;pages=trial;}
    }
    return {pages,src,foot};
  }

  function background(ctx,h,neo){
    if(neo){
      ctx.fillStyle='#f1f1ef';ctx.fillRect(0,0,W,h);
      ctx.fillStyle='#1111110f';
      for(let x=0;x<W;x+=44)ctx.fillRect(x,0,2,h);
      for(let y=0;y<h;y+=44)ctx.fillRect(0,y,W,2);
      ctx.fillStyle='#111';ctx.fillRect(58,58,W-100,h-100);
      ctx.fillStyle='#fff';ctx.fillRect(40,40,W-100,h-100);
      ctx.strokeStyle='#111';ctx.lineWidth=5;ctx.strokeRect(40,40,W-100,h-100);
    }else{
      const g=ctx.createLinearGradient(0,0,W,h);
      g.addColorStop(0,'#0b3527');g.addColorStop(.55,'#06251b');g.addColorStop(1,'#041a13');
      ctx.fillStyle=g;ctx.fillRect(0,0,W,h);
      ctx.strokeStyle='#15533b';ctx.lineWidth=3;ctx.strokeRect(36,36,W-72,h-72);
    }
    // Busur titik-titik dan bintang delapan sudut, seperti contoh APK.
    ctx.strokeStyle=neo?'#1257f566':'#8ed9ad55';ctx.lineWidth=4;
    ctx.setLineDash([3,14]);ctx.beginPath();ctx.moveTo(350,175);ctx.quadraticCurveTo(620,40,860,105);ctx.stroke();ctx.setLineDash([]);
    ctx.beginPath();
    for(let i=0;i<16;i++){const a=i*Math.PI/8,r=i%4===0?52:i%2===0?32:11;ctx[i?'lineTo':'moveTo'](930+r*Math.cos(a),125+r*Math.sin(a));}
    ctx.closePath();ctx.stroke();
  }

  function draw(d,plan,index){
    const neo=document.documentElement.dataset.skin==='neo';
    const {pages,src,foot}=plan,page=pages[index];
    const used=page.reduce((n,l)=>n+(l.h??STYLE[l.style][2]),0);
    const h=Math.min(H,Math.max(MIN,TOP+used+foot));
    const canvas=document.createElement('canvas');canvas.width=W;canvas.height=h;
    const ctx=canvas.getContext('2d');
    const ink=neo?'#111':'#f3fbf5',soft=neo?'#555':'#a9cbb7',accent=neo?'#1257f5':'#35cf7e';
    background(ctx,h,neo);
    ctx.direction='ltr';ctx.textAlign='left';ctx.textBaseline='top';
    const put=(t,x,y,f,c)=>{ctx.font=f;ctx.fillStyle=c;ctx.fillText(t,x,y);};
    put('RUANG ILMU',X,90,`800 40px ${FONT}`,ink);
    ctx.fillStyle=accent;ctx.fillRect(X,144,190,5);
    put(d.kind,X,164,`400 28px ${FONT}`,soft);
    ctx.fillStyle=soft+'66';ctx.fillRect(X,218,TEXT_W,2);
    let y=TOP;
    for(const l of page){
      if(l.t)put(l.t,X,y,font(l.style),l.style==='note'?soft:ink);
      y+=l.h??STYLE[l.style][2];
    }
    y=h-foot+24;
    ctx.fillStyle=soft+'66';ctx.fillRect(X,y,TEXT_W,2);
    put('— Ruang Ilmu',X,y+18,`600 26px ${FONT}`,ink);
    if(pages.length>1){ctx.textAlign='right';put(`${index+1}/${pages.length}`,W-X,y+18,`700 30px ${FONT}`,ink);ctx.textAlign='left';}
    src.forEach((l,i)=>put(l.t,X,y+60+i*STYLE.src[2],font('src'),soft));
    return canvas;
  }

  let dialog,urls=[];
  function preview(files){
    if(!dialog){
      dialog=document.createElement('dialog');dialog.className='ri-dialog ri-share';
      dialog.setAttribute('aria-label','Pratinjau gambar');document.body.append(dialog);
      dialog.addEventListener('close',()=>{urls.forEach(URL.revokeObjectURL);urls=[];dialog.replaceChildren();});
    }
    urls=files.map(f=>URL.createObjectURL(f));
    const el=(tag,cls,t)=>{const e=document.createElement(tag);e.className=cls;if(t)e.textContent=t;if(tag==='button')e.type='button';return e;};
    const list=el('div','ri-share-list');
    urls.forEach((u,i)=>{const img=el('img','');img.src=u;img.alt=`Gambar ${i+1} dari ${files.length}`;list.append(img);});
    const close=el('button','ri-dialog-secondary','Tutup'),main=el('button','primary-button','Unduh'),share=el('button','primary-button','Bagikan');
    close.addEventListener('click',()=>dialog.close());
    let canShare=false;
    try{canShare=!!navigator.canShare?.({files});}catch{}
    share.addEventListener('click',async()=>{
      // Hanya files: teks tambahan membuat iOS ikut mengirim berkas teks.
      try{await navigator.share({files});}
      catch(e){if(e.name!=='AbortError')toast('Tidak dapat dibagikan. Gunakan Unduh.');}
    });
    main.addEventListener('click',async()=>{
      for(let i=0;i<files.length;i++){
        const a=document.createElement('a');a.href=urls[i];a.download=files[i].name;dialog.append(a);a.click();a.remove();
        await new Promise(r=>setTimeout(r,400));
      }
    });
    const row=el('div','ri-dialog-actions');row.append(close,main,...(canShare?[share]:[]));
    dialog.replaceChildren(list,row);
    dialog.showModal();window.RIModal.opened(dialog);
  }

  async function image(d,button){
    button.disabled=true;
    try{
      const plan=layout(document.createElement('canvas').getContext('2d'),d),files=[];
      for(let i=0;i<plan.pages.length;i++){
        const blob=await new Promise(r=>draw(d,plan,i).toBlob(r,'image/png'));
        if(!blob)throw new Error('Gambar kosong');
        const suffix=plan.pages.length>1?`-${i+1}`:'';
        files.push(new File([blob],`RuangIlmu-${d.name}${suffix}.png`,{type:'image/png'}));
      }
      if(button.isConnected)preview(files);
    }catch(e){console.error(e);toast('Gambar belum dapat dibuat.');}
    finally{button.disabled=false;}
  }

  function actions(d){
    const row=document.createElement('div');row.className='share-actions';
    [['Copy Text',()=>copy(d)],['Share as Image',b=>image(d,b)]].forEach(([label,run])=>{
      const b=document.createElement('button');b.type='button';b.className='quran-back';b.textContent=label;
      b.addEventListener('click',()=>run(b));row.append(b);
    });
    return row;
  }
  return {actions};
})();
