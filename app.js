'use strict';
const $=id=>document.getElementById(id), fmt=n=>n.toLocaleString('en-US'),
 size=n=>n>1048576?(n/1048576).toFixed(1)+' MB':Math.ceil(n/1024)+' KB',
 date=e=>new Date(e.date.slice(0,10)+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}),
 el=(tag,text)=>{let a=document.createElement(tag);a.textContent=text;return a},
 button=(label,fn)=>{let a=el('button',label);a.onclick=fn;return a},
 type=f=>f[0].endsWith('.jpg')?'JPEG':f[0].endsWith('.pdf')?'PDF':f[0].endsWith('.dcm')?'DICOM':'Index';
let delay;
let exams,id,exam,images,pos,version=0,clock,filter,page,timer,frame,playing=false;
const cache=new Map(), originals=new Map(), thumbs=new Map();
function notify(msg){clearTimeout(timer);$('notice').textContent=msg;timer=setTimeout(()=>$('notice').textContent='',4200)}
async function request(url){
 const r=await fetch(url);if(!r.ok)throw Error('File unavailable. Please retry.');return r.arrayBuffer()
}
function cached(map,url,max,load){
 if(map.has(url)){const v=map.get(url);map.delete(url);map.set(url,v);return v}
 const value=load().catch(err=>{map.delete(url);throw err});map.set(url,value);
 if(map.size>max)map.delete(map.keys().next().value);return value
}
async function photo(k,img){
 const url=k+'/p'+img[4]+'.bin';
 const data=await cached(cache,url,20,()=>request(url));
 return new Blob([new Uint8Array(data,img[5],img[6])],{type:'image/jpeg'})
}
function show(target,blob){
 if(target.src.startsWith('blob:'))URL.revokeObjectURL(target.src);
 target.src=URL.createObjectURL(blob)
}
async function chunk(k,j){
 const url=k+'/z'+j+'.bin';
 return cached(originals,url,4,async()=>{
 const buf=await request(url),[length,hash]=exams[k].parts[j];
 const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',buf)),v=>v.toString(16).padStart(2,'0')).join('');
 if(buf.byteLength!==length||digest!==hash)throw Error('File check failed. Please reload.');
 return buf})
}
function save(blob,name){
 const a=el('a','');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
async function downloadZip(){
 const k=id,e=exam,parts=[];let done=0,cursor=0;
 $('zip').disabled=true;
 try{
 async function worker(){while(cursor<e.parts.length){const j=cursor++;parts[j]=await chunk(k,j);$('zip').textContent='Preparing '+Math.round(100*++done/e.parts.length)+'%'}}
 await Promise.all([worker(),worker(),worker()]);
 save(new Blob(parts,{type:'application/zip'}),e.name+'.zip')
 }catch(err){notify(err.message)}finally{$('zip').disabled=false;zipLabel()}
}
function zipLabel(){if(!$('zip').disabled)$('zip').textContent='Download ZIP · '+size(exam.parts.reduce((s,p)=>s+p[0],0))}
async function file(i,open=false){
 const e=exam,k=id,f=e.files[i],kind=type(f),tab=open?window.open('about:blank','_blank'):null;
 try{
 let blob;
 if(kind==='JPEG')blob=await photo(k,e.images.find(x=>x[2]===i));
 else{
 const block=8388608,first=Math.floor(f[2]/block),last=Math.floor((f[2]+f[3]-1)/block),parts=[];
 for(let j=first;j<=last;j++)parts.push(await chunk(k,j));
 const start=f[2]%block;
 const stream=new Blob(parts).slice(start,start+f[3]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
 blob=new Blob([await new Response(stream).arrayBuffer()],{type:kind==='PDF'?'application/pdf':'application/dicom'})
 }
 if(blob.size!==f[1])throw Error('Incomplete download');
 if(tab){const url=URL.createObjectURL(blob);tab.location.replace(url);setTimeout(()=>URL.revokeObjectURL(url),180000)}
 else save(blob,f[0].split('/').pop())
 }catch(err){if(tab)tab.close();notify(err.message+' Try downloading the ZIP.')}
}
function stop(){clearInterval(clock);playing=false;$('play').textContent='▶'}
function go(target){
 pos=Math.max(0,Math.min(images.length-1,target));
 $('jump').value=$('slider').value=pos+1;$('position').textContent=fmt(pos+1)+' / '+fmt(images.length);
 const stamp=++version,k=id,img=images[pos];
 if(!cache.has(k+'/p'+img[4]+'.bin')){
  $('loading').textContent='Loading…';$('scan').style.visibility='hidden';$('meta').textContent='';
 }
 clearTimeout(delay);cancelAnimationFrame(frame);
 const draw=async()=>{
 const t=setTimeout(()=>{if(stamp===version){$('scan').style.visibility='hidden';$('loading').textContent='Loading…'}},140);
 try{
 const blob=await photo(k,img);
 if(stamp!==version)return;
 show($('scan'),blob);$('scan').style.visibility='visible';$('loading').textContent='';
 $('meta').textContent='Series '+img[0]+'   ·   Image '+img[1];
 strip();
 for(const x of [images[pos+8],images[pos-8]])if(x&&x[4]!==img[4])photo(k,x).catch(()=>{})
 }catch(err){if(stamp===version){stop();$('scan').style.visibility='hidden';$('loading').textContent='Could not load image. Click to retry.'}}
 finally{clearTimeout(t)}
 };
 if(cache.has(k+'/p'+img[4]+'.bin')||playing)frame=requestAnimationFrame(draw);
 else delay=setTimeout(draw,55)
}
function strip(){
 const len=Math.min(innerWidth<650?7:11,images.length),start=Math.max(0,Math.min(pos-Math.floor(len/2),images.length-len)),keep=new Set(),nodes=[];
 for(let i=start;i<start+len;i++){
 const img=images[i];keep.add(img);
 let b=thumbs.get(img);
 if(!b){
 b=button('',()=>{stop();go(i)});b.title='Image '+(i+1);
 const t=el('img','');t.alt=b.title;b.append(t);thumbs.set(img,b);
 photo(id,img).then(blob=>{if(thumbs.get(img)===b)show(t,blob)}).catch(()=>{})
 }
 b.className=i===pos?'active':'';nodes.push(b)
 }
 for(const [key,b] of thumbs)if(!keep.has(key)){URL.revokeObjectURL(b.firstChild.src);thumbs.delete(key)}
 $('strip').replaceChildren(...nodes)
}
function series(start=0){
 stop();const key=Number($('series').value);images=exam.images.filter(img=>!key||key===img[0]);
 $('slider').max=$('jump').max=images.length;
 for(const name of ['slider','prev','next','play','jump'])$(name).disabled=images.length<2;
 go(start)
}
function choose(k,start=0){
 id=k;exam=exams[k];renderSummary(exam.date);$('mobile').value=k;
 history.replaceState(null,'','#exam-'+(k+1));document.title=exam.title+' · Slice';
 Array.from($('library').children).forEach((b,i)=>b.className=i===k?'active':'');
 $('title').textContent=exam.title;$('date').textContent=date(exam)+'  ·  '+exam.date.slice(11).replaceAll('.',':')+'  ·  '+fmt(exam.images.length)+' images';
 zipLabel();const index=exam.files.findIndex(f=>type(f)==='PDF');
 $('report').hidden=index<0;$('report').onclick=()=>file(index,true);
 const groups=new Map();for(const [s] of exam.images)groups.set(s,(groups.get(s)||0)+1);
 $('series').replaceChildren(new Option('All series · '+groups.size,''));
 groups.forEach((n,s)=>$('series').add(new Option('Series '+s+' · '+n+' images',s)));
 $('strip').replaceChildren();$('scan').style.visibility='hidden';$('meta').textContent='';series(start);
 filter='All';page=0;$('search').value='';$('n').textContent=fmt(exam.files.length);list()
}
function list(){
 const q=$('search').value.trim().toLowerCase(),all=exam.files.map((f,i)=>({f,i,t:type(f)})),rows=all.filter(x=>(filter==='All'||filter===x.t)&&x.f[0].toLowerCase().includes(q));
 $('filters').replaceChildren();
 for(const t of ['All','JPEG','DICOM','PDF','Index']){
 const n=t==='All'?all.length:all.filter(x=>x.t===t).length;if(!n)continue;
 const b=button(t+' '+fmt(n),()=>{filter=t;page=0;list()});if(filter===t)b.className='active';$('filters').append(b)
 }
 const a=page*40,end=Math.min(rows.length,a+40);$('rows').replaceChildren();
 for(const {f,i,t} of rows.slice(a,end)){
 const r=el('div','');r.className='row';const bytes=el('span',size(f[1]));bytes.className='size';
 r.append(el('small',t),el('span',f[0]),bytes);
 if(t==='JPEG')r.append(button('View',()=>{$('series').value='';series(exam.images.findIndex(x=>x[2]===i));$('viewer').scrollIntoView({block:'center'})}));
 if(t==='PDF')r.append(button('View',()=>file(i,true)));
 r.append(button('Download ↓',()=>file(i)));$('rows').append(r)
 }
 $('pages').textContent=rows.length?fmt(a+1)+'–'+fmt(end)+' of '+fmt(rows.length):'No matching files';$('back').disabled=!page;$('more').disabled=end>=rows.length
}
async function init(){
 const archive=await (await fetch('library.json')).json();
 // Keep the original numbered asset directories and share links for the first three exams.
 exams=archive.slice(0,3);
 $('count').textContent=exams.length;$('totals').textContent=fmt(exams.reduce((a,e)=>a+e.images.length,0))+' images · '+fmt(exams.reduce((a,e)=>a+e.files.length,0))+' files';
 exams.forEach((e,k)=>{
 const b=button('',()=>{choose(k);window.scrollTo(0,0)}),img=el('img',''),label=el('div','');img.alt='';
 label.append(el('b',e.title),el('small',date(e)+' · '+(e.images.length<10?e.date.slice(11,16).replace('.',':')+' · ':'')+fmt(e.images.length)+' img'));
 b.append(img,label);$('library').append(b);$('mobile').add(new Option(e.name,k))
 });
 $('notice').textContent='';document.querySelector('article').hidden=false;
 function route(){let m=location.hash.match(/^#exam-(\d+)(?:-(\d+))?/);choose(m&&exams[m[1]-1]?m[1]-1:0,m?.[2]?m[2]-1:0)}
 route();window.onhashchange=route;
 setTimeout(()=>exams.forEach((e,k)=>photo(k,e.images[Math.floor(e.images.length/2)]).then(blob=>show($('library').children[k].firstChild,blob)).catch(()=>{})),500);
 $('mobile').onchange=e=>choose(+e.target.value);$('series').onchange=()=>series();
 $('slider').oninput=e=>{stop();go(+e.target.value-1)};$('jump').onchange=$('slider').oninput;
 $('jump').onkeydown=e=>{if(e.key==='Enter')e.target.blur()};
 $('next').onclick=()=>{stop();go(pos+1)};$('prev').onclick=()=>{stop();go(pos-1)};
 $('loading').onclick=()=>go(pos);
 $('play').onclick=()=>{if(playing)return stop();playing=true;$('play').textContent='Ⅱ';clock=setInterval(()=>go((pos+1)%images.length),145)};
 $('expand').onclick=()=>$('viewer').classList.toggle('large');
 document.onkeydown=e=>{
 if(e.key==='Escape')$('viewer').classList.remove('large');
 if(['INPUT','SELECT','BUTTON'].includes(e.target.tagName)&&!['ArrowLeft','ArrowRight'].includes(e.key))return;
 if(['INPUT','SELECT'].includes(e.target.tagName))return;
 if(['ArrowLeft','ArrowRight',' '].includes(e.key)){e.preventDefault();if(e.key===' ')$('play').click();else{stop();go(pos+(e.key==='ArrowLeft'?-1:1))}}
 };
 $('dicom').onclick=()=>file(images[pos][3]);
 $('zip').onclick=downloadZip;$('save').onclick=()=>file(images[pos][2]);
 $('search').oninput=()=>{page=0;list()};for(const key of ['back','more'])$(key).onclick=()=>{page+=key==='more'?1:-1;list();document.querySelector('.files').scrollIntoView()};
 $('share').onclick=async()=>{
 const link=location.href.split('#')[0]+'#exam-'+(id+1)+'-'+(exam.images.indexOf(images[pos])+1);
 try{await navigator.clipboard.writeText(link);notify('Link to this image copied')}catch{prompt('Copy link',link)}
 }
}
init().catch(()=>notify('Could not load the library. Reload to retry.'))
