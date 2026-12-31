// Bài 19: video kể chuyện + bé thực hành trên Word ảo
// Bản thử: chỉ bật khi địa chỉ có ?thu19 (học sinh vẫn thấy Bài 19 cũ)
(function(){
if(!/[?&]thu19\b/.test(location.search))return;
const W=800,H=500;
const snd=k=>{try{beep(k)}catch(e){}};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const WHO={k:['📖','Người kể'],o:['🦉','Cú Bông'],s:['🐿️','Sóc Nâu']};

/* ---------- Word ảo ---------- */
const TIPS={save:['Save (Ctrl+S)','Lưu tài liệu.'],undo:['Undo (Ctrl+Z)','Hoàn tác: quay lại bước trước.'],redo:['Redo (Ctrl+Y)','Làm lại việc vừa hoàn tác.'],
 b:['Bold (Ctrl+B)','Làm chữ đậm.'],i:['Italic (Ctrl+I)','Làm chữ nghiêng.'],u:['Underline (Ctrl+U)','Gạch chân chữ.'],color:['Font Color','Đổi màu chữ.'],paste:['Paste (Ctrl+V)','Dán nội dung.'],
 file:['File','Mở Backstage view (hậu trường).'],rdisp:['Ribbon Display Options','Ẩn hoặc hiện thanh Ribbon.'],qatdd:['Customize Quick Access Toolbar','Thêm nút vào thanh truy cập nhanh.']};
const TABS=['Home','Insert','Design','Layout','References','Review','View'];
const RIB={
 home:[['Clipboard',[['paste','📋','Paste',1]]],['Font',[['font','','Calibri ▾'],['size','','11 ▾'],['b','<b>B</b>'],['i','<i>I</i>'],['u','<u>U</u>'],['color','<u style="text-decoration-color:red">A</u>']]],['Paragraph',[['al','≡'],['ac','☰'],['ar','≣']]],['Styles',[['st1','','Normal'],['st2','','Heading 1']]]],
 insert:[['Pages',[['cover','📄','Cover Page',1]]],['Tables',[['table','▦','Table',1]]],['Illustrations',[['pic','🖼️','Pictures',1],['shape','⬟','Shapes',1],['icon','😀','Icons',1]]],['Text',[['tbox','🔤','Text Box',1]]]],
 design:[['Document Formatting',[['theme','🎨','Themes',1],['colors','🌈','Colors',1],['fonts','🔠','Fonts',1]]]],
 layout:[['Page Setup',[['marg','📏','Margins',1],['ori','↕️','Orientation',1],['psize','📄','Size',1]]]],
 references:[['Table of Contents',[['toc','📑','Contents',1]]]],
 review:[['Proofing',[['spell','🔤','Spelling',1]]]],
 view:[['Views',[['read','📖','Read Mode',1],['print','📄','Print Layout',1]]]]
};
const BS=[['home','🏠','Home'],['new','📄','New'],['open','📂','Open'],['info','ℹ️','Info'],['save','💾','Save'],['saveas','🗂️','Save As'],['print','🖨️','Print'],['share','📤','Share'],['export','📦','Export'],['close','✖️','Close']];
const BSP={
 home:'<h4>Chào buổi sáng!</h4><p>Gần đây: Thiep moi sinh nhat.docx</p>',
 new:'<h4>New · Tạo mới</h4><div class="wv-tl"><span><i></i>Blank document</span><span><i class="t1"></i>Thiệp</span><span><i class="t2"></i>Báo cáo</span></div>',
 open:'<h4>Open · Mở</h4><p>📄 Thiep moi sinh nhat.docx</p><p>📄 Bai van ta con meo.docx</p><p>📁 Browse</p>',
 info:'<h4>Info · Thông tin</h4><p>Thiep moi sinh nhat.docx</p><p>Tác giả: Cú Bông</p>',
 save:'<h4>Save · Lưu</h4><p class="ok">✔ Đã lưu thiệp!</p>',
 saveas:'<h4>Save As · Lưu với tên khác</h4><p>📁 This PC</p><p>📁 Browse</p>',
 print:'<h4>Print · In</h4><button class="wv-big" data-a="print">🖨️ Print</button><div class="wv-mini">🎂 Thiệp mời<br>sinh nhật</div>',
 share:'<h4>Share · Chia sẻ</h4><p>📧 Gửi email cho bạn</p><p>🔗 Gửi liên kết</p>',
 export:'<h4>Export · Xuất</h4><p>📕 Tạo PDF</p>',
 close:'<h4>Close · Đóng</h4><p>Đóng tài liệu này.</p>'
};
function initState(o){return Object.assign({tab:'home',rib:true,win:'max',bs:null,dd:false,zoom:100,view:'print',caret:1,sel:false,bold:false,del:false,saved:false,printed:0,qat:['save','undo','redo'],
 lines:['🎂 THIỆP MỜI SINH NHẬT','Mời bạn đến dự Sinh nhật của Cú Bông!']},o||{})}

function makeUI(cam){
 const ui={st:initState(),on:null,after:null,hover:false};
 const win=document.createElement('div');win.className='wv-desk';cam.appendChild(win);
 const lineHTML=(t,k)=>{let h=esc(t);if(k===1)h=h.replace('Sinh nhật',`<span class="w${ui.st.bold?' bo':''}${ui.st.sel?' se':''}" data-w="1">Sinh nhật</span>`);return `<div class="ln${k===0?' h':''}" data-l="${k}">${h}${ui.st.caret===k?'<i class="cr"></i>':''}</div>`};
 ui.render=()=>{const s=ui.st;const words=s.lines.filter((_,k)=>!(s.del&&k===2)).join(' ').split(/\s+/).filter(Boolean).length;
  const rib=s.rib?`<div class="wv-rib" data-z="ribbon">${(RIB[s.tab]||[]).map(g=>`<div class="g"><div class="gb">${g[1].map(b=>`<button class="${b[3]?'big':''}" data-rb="${b[0]}"${TIPS[b[0]]?` data-tip="${b[0]}"`:''}>${b[1]}${b[2]?`<small>${b[2]}</small>`:''}</button>`).join('')}</div><span>${g[0]}</span></div>`).join('')}</div>`:'<div class="wv-rib off" data-z="ribbon"></div>';
  win.innerHTML=`<div class="wv-win ${s.win}" data-z="win">
  <div class="wv-top"><div class="wv-qat" data-z="qat">${s.qat.map(q=>`<button data-q="${q}" data-tip="${q}">${{save:'💾',undo:'↶',redo:'↷',qprint:'🖨️',open:'📂',new:'📄'}[q]}</button>`).join('')}<button class="dd" data-a="qatdd" data-tip="qatdd">▾</button></div>
   <div class="wv-ttl" data-z="title">Thiep moi sinh nhat - Word</div>
   <div class="wv-ctl2"><button data-a="rdisp" data-tip="rdisp" data-z="rdisp">⌃</button><span data-z="ctrl"><button data-a="min">—</button><button data-a="max">${s.win==='max'?'❐':'▢'}</button><button class="x" data-a="close">✕</button></span></div></div>
  <div class="wv-tabs" data-z="tabs"><button class="file" data-a="file" data-tip="file" data-z="file">File</button>${TABS.map(t=>`<button data-tab="${t.toLowerCase()}" class="${s.tab===t.toLowerCase()?'on':''}">${t}</button>`).join('')}</div>
  ${rib}
  <div class="wv-docw" data-z="doc"><div class="wv-page" style="transform:scale(${s.zoom/100})">${s.lines.map((t,k)=>s.del&&k===2?'':lineHTML(t,k)).join('')}</div></div>
  <div class="wv-stat" data-z="status"><span data-z="stinfo" data-a="stinfo">Trang 1/1 · ${words} từ · Tiếng Việt</span><span class="sp"></span><span class="vw" data-z="views">${['read','print','web'].map(v=>`<button data-v="${v}" class="${s.view===v?'on':''}">${{read:'📖',print:'📄',web:'🌐'}[v]}</button>`).join('')}</span><span class="zm" data-z="zoom"><button data-a="zm-">−</button><i><b style="left:${Math.min(100,(s.zoom-50)/1.5)}%"></b></i><button data-a="zm+">+</button><em>${s.zoom}%</em></span></div>
  ${s.bs?`<div class="wv-bs" data-z="bs"><div class="l"><button class="bk" data-bs="back" data-z="back">←</button>${BS.map(b=>`<button data-bs="${b[0]}" class="${s.bs===b[0]?'on':''}">${b[1]} ${b[2]}</button>`).join('')}</div><div class="r" data-z="bsr">${BSP[s.bs]||''}</div></div>`:''}
  ${s.dd?`<div class="wv-ddm"><b>Customize Quick Access Toolbar</b>${[['new','New'],['open','Open'],['save','Save'],['qprint','Quick Print'],['undo','Undo'],['redo','Redo']].map(q=>`<button data-qa="${q[0]}">${s.qat.includes(q[0])?'✔':'&nbsp;&nbsp;'} ${q[1]}</button>`).join('')}</div>`:''}
  </div><div class="wv-tb"><span>⊞</span><span>🔍</span><button class="wv-tbw${s.win==='min'?' blink':''}" data-a="tbw">W</button></div>`};
 let evs=[];const emit=e=>{evs.push(e);ui.on&&ui.on(e)};
 ui.click=t=>{evs=[];const s=ui.st;const g=(a)=>t.closest(a);let el;
  if(el=g('[data-a]')){const a=el.dataset.a;
   if(a==='file'){s.bs='info';s.dd=false;emit('bs:in')}
   else if(a==='print'){s.printed++;emit('print');ui.flash('🖨️ Đang in thiệp…')}
   else if(a==='qatdd'){s.dd=!s.dd;emit('qat:menu')}
   else if(a==='rdisp'){s.rib=!s.rib;emit(s.rib?'rib:show':'rib:hide')}
   else if(a==='min'){s.win='min';emit('win:min')}
   else if(a==='max'){s.win=s.win==='max'?'rest':'max';emit('win:max')}
   else if(a==='close'){ui.flash('Nhớ lưu thiệp trước khi đóng nha!');emit('win:close')}
   else if(a==='tbw'){if(s.win==='min'){s.win='max';emit('win:restore')}}
   else if(a==='stinfo')emit('z:status');
   else if(a==='zm+'||a==='zm-'){s.zoom=Math.max(50,Math.min(200,s.zoom+(a==='zm+'?10:-10)));emit('zoom:'+s.zoom)}}
  else if(el=g('[data-bs]')){const b=el.dataset.bs;if(b==='back'){s.bs=null;emit('bs:out')}else{s.bs=b;emit('bs:'+b);if(b==='save'){s.saved=true;emit('save')}}}
  else if(el=g('[data-tab]')){s.tab=el.dataset.tab;emit('tab:'+s.tab)}
  else if(el=g('[data-qa]')){const q=el.dataset.qa,h=s.qat.includes(q);s.qat=h?s.qat.filter(x=>x!==q):[...s.qat,q];s.dd=false;emit((h?'qat:del:':'qat:add:')+q)}
  else if(el=g('[data-q]')){const q=el.dataset.q;
   if(q==='save'){s.saved=true;ui.flash('💾 Đã lưu!');emit('save')}
   else if(q==='undo'){if(s.del){s.del=false;s.redo=true}emit('undo')}
   else if(q==='redo'){if(s.redo){s.del=true;s.redo=false}emit('redo')}
   else if(q==='qprint'){s.printed++;ui.flash('🖨️ Đang in thiệp…');emit('print')}
   else if(q==='open'){s.bs='open';emit('bs:in');emit('bs:open')}
   else emit('qat:'+q)}
  else if(el=g('[data-rb]')){const r=el.dataset.rb;if(r==='b'&&s.sel){s.bold=!s.bold;emit('bold')}emit('btn:'+r)}
  else if(el=g('[data-v]')){s.view=el.dataset.v;emit('view')}
  else if(el=g('[data-z=title]'))emit('z:title');
  else if(el=g('[data-l]')){s.caret=+el.dataset.l;s.sel=!!t.closest('[data-w]');emit(s.sel?'sel:word':'caret:'+s.caret)}
  ui.render();const e=evs;evs=[];ui.after&&ui.after(e)};
 win.addEventListener('click',e=>{if(!ui.live)return;ui.click(e.target)});
 ui.key=k=>{const s=ui.st;if(k==='b'){if(s.sel){s.bold=!s.bold;ui.render();emit('bold')}}};
 ui.flash=t=>{const f=document.createElement('div');f.className='wv-flash';f.textContent=t;cam.appendChild(f);setTimeout(()=>f.remove(),1600)};
 ui.render();return ui}

/* ---------- Trình phát ---------- */
function mount(root,ep){
 root.innerHTML=`<div class="wv-scroll"><div class="wv-wrap"><div class="wv-stage"><div class="wv-cam"><div class="wv-hl"><span></span></div><div class="wv-tip"></div><div class="wv-cur"></div></div><div class="wv-blk"></div><div class="wv-card"></div></div></div></div>
 <div class="wv-cap"><span class="wv-av">🦉</span><div><b class="wv-who">Cú Bông</b><span class="wv-txt"></span></div></div>
 <div class="wv-ctl"><button class="btn ghost wv-pp" disabled>⏸</button><i class="wv-prog"><b></b></i><button class="btn ghost wv-re">⟲ Xem lại video</button></div>
 <div class="wv-task" hidden></div>`;
 const Q=s=>root.querySelector(s);const wrap=Q('.wv-wrap'),stage=Q('.wv-stage'),cam=Q('.wv-cam'),cur=Q('.wv-cur'),hl=Q('.wv-hl'),tip=Q('.wv-tip'),card=Q('.wv-card'),blk=Q('.wv-blk');
 const ui=makeUI(cam);cam.insertBefore(cam.lastChild,cam.firstChild);
 let k=1;const fit=()=>{if(!document.body.contains(root))return removeEventListener('resize',fit);k=Math.max(wrap.parentNode.clientWidth,520)/W;wrap.style.width=W*k+'px';wrap.style.height=H*k+'px';stage.style.transform=`scale(${k})`};addEventListener('resize',fit);fit();
 const alive=()=>document.body.contains(root);
 let run=null,paused=false,typeT=null;
 const sleep=(ms,r)=>new Promise((res,rej)=>{let left=ms,last=performance.now();const tk=()=>{if(r.dead||!alive())return rej('stop');const n=performance.now();if(!paused)left-=n-last;last=n;left<=0?res():setTimeout(tk,40)};tk()});
 const pos=el=>{const c=cam.getBoundingClientRect(),r=el.getBoundingClientRect(),f=c.width/W;return{x:(r.left-c.left)/f,y:(r.top-c.top)/f,w:r.width/f,h:r.height/f}};
 const find=s=>cam.querySelector(s);
 const say=(who,t)=>{const w=WHO[who]||WHO.o;Q('.wv-av').textContent=w[0];Q('.wv-who').textContent=w[1];const el=Q('.wv-txt');clearInterval(typeT);const ch=[...t];let i=0;el.textContent='';typeT=setInterval(()=>{if(!alive())return clearInterval(typeT);if(paused)return;el.textContent+=ch[i++]||'';if(i>=ch.length)clearInterval(typeT)},32)};
 const setCur=(x,y,ib)=>{cur.style.left=x+'px';cur.style.top=y+'px';cur.classList.toggle('ib',!!ib)};
 const moveTo=el=>{const p=pos(el);setCur(p.x+p.w/2,p.y+p.h/2,!!el.closest('.wv-page'))};
 const showHL=(el,label)=>{const p=pos(el);Object.assign(hl.style,{left:p.x-5+'px',top:p.y-5+'px',width:p.w+10+'px',height:p.h+10+'px',display:'block'});hl.querySelector('span').textContent=label||'';hl.querySelector('span').style.display=label?'':'none';hl.classList.toggle('lowl',p.y>H-110);hl.classList.toggle('edl',p.x<70);hl.classList.toggle('edr',p.x+p.w>W-70)};
 const hideHL=()=>{hl.style.display='none'};
 const showTip=key=>{const el=find(`[data-tip="${key}"]`);if(!el||!TIPS[key])return;const p=pos(el);tip.innerHTML=`<b>${esc(TIPS[key][0])}</b><br>${esc(TIPS[key][1])}`;tip.style.left=Math.min(p.x,W-230)+'px';tip.style.top=p.y+p.h+6+'px';tip.style.display='block'};
 const hideTip=()=>{tip.style.display='none'};
 const zoom=(el,s)=>{if(!el){cam.style.transform='';return}const p=pos(el),cx=p.x+p.w/2,cy=p.y+p.h/2;let tx=W/2-cx*s,ty=H/2-cy*s;tx=Math.min(0,Math.max(W-W*s,tx));ty=Math.min(0,Math.max(H-H*s,ty));cam.style.transform=`translate(${tx}px,${ty}px) scale(${s})`};
 const ripple=()=>{const r=document.createElement('i');r.className='wv-rip';r.style.left=cur.style.left;r.style.top=cur.style.top;cam.appendChild(r);setTimeout(()=>r.remove(),600)};
 async function act(a,r){const [op,x,y]=a;const el=typeof x==='string'&&op!=='card'?find(x):null;
  if(op==='mv'&&el){moveTo(el);await sleep(950,r)}
  else if(op==='ck'&&el){moveTo(el);await sleep(950,r);ripple();snd('tap');ui.click(el);await sleep(450,r)}
  else if(op==='hv'&&el){moveTo(el);await sleep(950,r);showTip(el.dataset.tip);await sleep(1400,r)}
  else if(op==='hl'&&el)showHL(el,y);
  else if(op==='unhl')hideHL();
  else if(op==='untip')hideTip();
  else if(op==='zm')zoom(el,y||2);
  else if(op==='zo')zoom(null);
  else if(op==='w')await sleep(x,r);
  else if(op==='card'){card.innerHTML=x;card.style.display='grid'}
  else if(op==='uncard')card.style.display='none';
  else if(op==='fn')x(ui)}
 const dur=t=>Math.max(3400,1400+[...t].length*62);
 const prog=Q('.wv-prog b');
 async function play(){if(run)run.dead=true;const r=run={dead:false};paused=false;ui.on=null;ui.after=null;Q('.wv-task').hidden=true;blk.style.display='block';ui.live=false;
  ui.st=initState(ep.st);ui.render();zoom(null);hideHL();hideTip();card.style.display='none';cur.style.display='block';setCur(W*0.6,H*0.6);
  const pp=Q('.wv-pp');pp.disabled=false;pp.textContent='⏸ Dừng';
  try{for(let i=0;i<ep.v.length;i++){const s=ep.v[i];prog.style.width=(i/ep.v.length*100)+'%';const t0=performance.now();if(s.say)say(s.who||'o',s.say);
    for(const a of (s.a||[]))await act(a,r);
    const need=(s.d||(s.say?dur(s.say):1500))-(performance.now()-t0);if(need>0)await sleep(need,r)}
   prog.style.width='100%';ended()}catch(e){if(e!=='stop')console.error(e)}}
 function ended(){pp().disabled=true;pp().textContent='⏸';hideTip();hideHL();zoom(null);card.innerHTML=`<div class="wv-end"><div>🎬 Hết tập ${ep.n}</div><b>Tới lượt em giúp Cú Bông!</b><button class="btn sun" data-go="task">✋ Thực hành ngay</button></div>`;card.style.display='grid';card.querySelector('[data-go]').onclick=()=>task();snd('win')}
 const pp=()=>Q('.wv-pp');
 Q('.wv-pp').onclick=()=>{paused=!paused;pp().textContent=paused?'▶ Xem tiếp':'⏸ Dừng';root.classList.toggle('paused',paused)};
 Q('.wv-re').onclick=()=>{snd('tap');play()};
 /* ---------- Bé thực hành ---------- */
 function task(){if(run)run.dead=true;run=null;paused=false;const T=ep.task;ui.st=initState(ep.tst||ep.st);ui.render();zoom(null);hideHL();hideTip();card.style.display='none';cur.style.display='none';blk.style.display='none';ui.live=true;
  prog.style.width='100%';pp().disabled=true;
  const box=Q('.wv-task');box.hidden=false;let i=0,wrong=0;
  const draw=()=>{box.innerHTML=`<b>✋ Tới lượt em!</b><ol>${T.steps.map((s,j)=>`<li class="${j<i?'ok':j===i?'now':''}">${j<i?'✅':j===i?'👉':'⬜'} ${esc(s.ask)}</li>`).join('')}</ol>`};
  const ask=()=>{wrong=0;hideHL();if(i>=T.steps.length)return finish();draw();say('o',T.steps[i].ask)};
  const match=(e,p)=>p.endsWith('*')?e.startsWith(p.slice(0,-1)):e===p;
  ui.on=e=>{const s=T.steps[i];if(s&&match(e,s.ev)){i++;snd('ok');hideHL();hideTip();say('o',['Giỏi quá! 🎉','Đúng rồi! 👏','Tuyệt vời! ⭐'][Math.floor(Math.random()*3)]);ui.done=true;setTimeout(()=>{if(alive())ask()},1100)}};
  ui.after=e=>{if(ui.done){ui.done=false;return}const s=T.steps[i];if(!s)return;if(e.length&&e.every(x=>(s.allow||[]).some(p=>match(x,p))))return;
   wrong++;snd('bad');say('o',(e.length?'Chưa đúng rồi. ':'Chỗ đó chưa phải nha. ')+s.hint);if(wrong>=2&&s.glow){ui.render();const el=find(s.glow);el&&showHL(el,'Bấm vào đây')}};
  // ScreenTip khi rê chuột
  let hvT=null;cam.onmouseover=e=>{const b=e.target.closest('[data-tip]');clearTimeout(hvT);if(!b||!ui.live){hideTip();return}hvT=setTimeout(()=>{if(alive()&&b.isConnected){showTip(b.dataset.tip);ui.on&&ui.on('tip:'+b.dataset.tip)}},600)};
  ask()}
 function finish(){ui.on=null;ui.after=null;const p=IC3.prog();p.v19=p.v19||[];if(!p.v19.includes(ep.id))p.v19.push(ep.id);IC3.saveProg(p);
  snd('win');try{IC3.confetti()}catch(e){}
  Q('.wv-task').innerHTML=`<div class="wv-piece"><span>🧩</span><div><b>Em nhận được mảnh thiệp số ${ep.n}!</b><br>${esc(ep.done)}</div></div>`;say('o',ep.done);IC3.pass&&IC3.pass()}
 // bắt đầu: màn hình mở đầu
 card.innerHTML=`<div class="wv-start"><div class="ep">Tập ${ep.n}</div><b>${esc(ep.title)}</b><button class="btn sun" data-go="play">▶ Xem phim</button>${ep.skip&&ep.skip()?'<button class="btn ghost" data-go="task">✋ Thực hành luôn</button>':''}</div>`;card.style.display='grid';
 card.querySelector('[data-go=play]').onclick=()=>{snd('tap');play()};const tg=card.querySelector('[data-go=task]');if(tg)tg.onclick=()=>task();
 say('o',`Tập ${ep.n}: ${ep.title}. Bấm ▶ để xem nha!`);
}

/* ---------- Kịch bản ---------- */
const isDone=id=>{try{return(IC3.prog().v19||[]).includes(id)}catch(e){return false}};
const EP=[
{id:'v1',n:1,title:'Cánh cửa bí mật',
 v:[
 {who:'k',say:'Mai là sinh nhật Cú Bông. Bông muốn làm một tấm thiệp mời thật đẹp bằng Word!',a:[['card','<div class="wv-intro">🦉🎂🎈<br><b>Tấm thiệp sinh nhật của Cú Bông</b></div>']]},
 {who:'o',say:'Nghe nói Word có một "hậu trường" bí mật. Cửa vào ở đâu ta?',a:[['uncard'],['mv','[data-z=title]']]},
 {who:'s',say:'Để tớ tìm giúp! Chắc là thẻ Home đó!',a:[['ck','[data-tab=home]']]},
 {who:'o',say:'Home? Không phải rồi, vẫn là trang viết thôi.',a:[['ck','[data-tab=insert]']]},
 {who:'s',say:'Insert? Cũng không phải luôn! Hu hu…',a:[['ck','[data-tab=home]']]},
 {who:'o',say:'Khoan! Nhìn góc trên, ngoài cùng bên trái nè…',a:[['zm','[data-z=file]',2.4],['hl','[data-z=file]','Thẻ File']]},
 {who:'o',say:'A, thẻ File! Bấm thử nha… Tách!',a:[['ck','[data-z=file]'],['unhl'],['zo']]},
 {who:'o',say:'Oa! Đây là Backstage view, hậu trường của Word!',a:[['hl','[data-z=bs]','Backstage view']]},
 {who:'o',say:'Ở hậu trường, mình quản lý tài liệu: tạo mới, mở, lưu, in…',a:[['unhl'],['mv','[data-bs=new]'],['mv','[data-bs=save]'],['mv','[data-bs=print]']]},
 {who:'s',say:'Ủa, ở đây không có trang giấy. Làm sao quay về viết thiệp?',a:[]},
 {who:'o',say:'Dễ ợt! Bấm mũi tên ← ở góc trên bên trái.',a:[['zm','[data-z=back]',2.4],['hl','[data-z=back]','Mũi tên quay lại']]},
 {who:'o',say:'Bấm một cái… về lại trang viết rồi!',a:[['ck','[data-z=back]'],['unhl'],['zo']]},
 {who:'o',say:'Nhớ nha: File để vào, mũi tên ← để ra!',a:[['card','<div class="wv-sum"><span><b>File</b> → vào hậu trường</span><span><b>←</b> → ra trang viết</span></div>']],d:4200}
 ],
 task:{steps:[
  {ask:'Bấm thẻ File để vào hậu trường.',ev:'bs:in',hint:'Thẻ File nằm ngoài cùng bên trái nha!',glow:'[data-z=file]',allow:['tab:*']},
  {ask:'Bấm mũi tên ← để quay lại trang viết.',ev:'bs:out',hint:'Mũi tên ← ở góc trên bên trái của hậu trường.',glow:'[data-z=back]',allow:['bs:*']},
  {ask:'Vào hậu trường thêm một lần nữa nào!',ev:'bs:in',hint:'Lại là thẻ File đó!',glow:'[data-z=file]'},
  {ask:'Giờ quay về trang viết thiệp nha.',ev:'bs:out',hint:'Bấm mũi tên ← nha.',glow:'[data-z=back]',allow:['bs:*']}]},
 done:'Em đã tìm ra cánh cửa hậu trường cùng Cú Bông!'},
{id:'v2',n:2,title:'Năm căn phòng trong hậu trường',
 v:[
 {who:'k',say:'Cú Bông đã tìm ra cửa. Lần này Bông vào thăm hậu trường kỹ hơn.',a:[['card','<div class="wv-intro">🦉🚪✨<br><b>Năm căn phòng trong hậu trường</b></div>']]},
 {who:'o',say:'Bấm thẻ File để vào hậu trường nha!',a:[['uncard'],['ck','[data-z=file]']]},
 {who:'o',say:'Bên trái có một dãy nút. Mỗi nút là một "căn phòng".',a:[['hl','.wv-bs .l','Các căn phòng']]},
 {who:'o',say:'Phòng New: tạo một tài liệu mới tinh.',a:[['unhl'],['ck','[data-bs=new]'],['hl','[data-z=bsr]','New']]},
 {who:'o',say:'Phòng Open: mở lại tài liệu đã làm trước đó.',a:[['unhl'],['ck','[data-bs=open]'],['hl','[data-z=bsr]','Open']]},
 {who:'o',say:'Phòng Save: lưu thiệp lại, kẻo mất công làm!',a:[['unhl'],['ck','[data-bs=save]'],['hl','[data-z=bsr]','Save']]},
 {who:'s',say:'Muốn in thiệp ra giấy thì sao? Tớ tìm ở thẻ Home mãi không thấy!',a:[['unhl']]},
 {who:'o',say:'Vì nút in nằm trong phòng Print của hậu trường đó!',a:[['ck','[data-bs=print]'],['zm','[data-z=bsr]',1.6]]},
 {who:'o',say:'Có nút Print to đùng. Bấm là máy in chạy rè rè!',a:[['hl','.wv-big','Print'],['w',1200],['unhl'],['zo']]},
 {who:'o',say:'Phòng Share: gửi thiệp cho bạn bè qua mạng.',a:[['ck','[data-bs=share]'],['hl','[data-z=bsr]','Share']]},
 {who:'s',say:'Tớ nhớ rồi! Nhưng tớ hay vào nhầm phòng lắm…',a:[['unhl']]},
 {who:'o',say:'Không sao, đọc tên trên nút rồi mới bấm nha. Xong thì bấm ← để về.',a:[['ck','[data-z=back]']]},
 {who:'o',say:'Ôn lại: New tạo, Open mở, Save lưu, Print in, Share chia sẻ!',a:[['card','<div class="wv-sum"><span><b>New</b> tạo mới</span><span><b>Open</b> mở</span><span><b>Save</b> lưu</span><span><b>Print</b> in</span><span><b>Share</b> chia sẻ</span></div>']],d:5000}
 ],
 task:{steps:[
  {ask:'Bông muốn in thiệp. Trước tiên, vào hậu trường nha.',ev:'bs:in',hint:'Bấm thẻ File ngoài cùng bên trái.',glow:'[data-z=file]',allow:['tab:*']},
  {ask:'Đưa Bông vào phòng Print (in).',ev:'bs:print',hint:'Tìm nút có chữ Print và máy in 🖨️.',glow:'[data-bs=print]'},
  {ask:'Bấm nút Print to để in thiệp.',ev:'print',hint:'Nút Print to nằm bên phải.',glow:'.wv-big',allow:['bs:print']},
  {ask:'Giờ vào phòng Save để lưu thiệp.',ev:'bs:save',hint:'Tìm nút Save có hình 💾.',glow:'[data-bs=save]',allow:['save']},
  {ask:'Vào phòng Share để gửi thiệp cho bạn.',ev:'bs:share',hint:'Tìm nút Share có hình 📤.',glow:'[data-bs=share]'},
  {ask:'Xong rồi! Bấm ← để quay về trang viết.',ev:'bs:out',hint:'Mũi tên ← ở góc trên bên trái.',glow:'[data-z=back]',allow:['bs:*']}]},
 done:'Em đã dẫn Cú Bông đi đúng cả năm căn phòng!'}
];
const vidSlide=ep=>{ep.skip=()=>isDone(ep.id);return{h:`🎬 Tập ${ep.n}: ${ep.title}`,html:`<div class="wv" id="wv-${ep.id}"></div>`,init:()=>mount(document.getElementById('wv-'+ep.id),ep),gate:true,done:()=>isDone(ep.id)}};

const L=(window.MORE_LESSONS||[]).find(l=>l.id==='b19');if(!L)return;
const S=n=>({s:'18-'+n});
L.title='Khám phá giao diện Word (bản thử có phim)';
L.slides=[vidSlide(EP[0]),vidSlide(EP[1]),{s:'18-17',q:1},{s:'18-18',q:1},{s:'18-19',w:10},{s:'18-20',w:15},{s:'18-21',w:12},{s:'18-22',w:12}];
window.MORE_SAY.b19=[
 'Tập 1: bấm ▶ Xem phim, rồi giúp Cú Bông mở cánh cửa bí mật nha!',
 'Tập 2: dẫn Cú Bông đi thăm năm căn phòng trong hậu trường!',
 'Bài 19! Mình cùng Cú Bông làm thiệp sinh nhật trong Word nha 🎂',
 'Bài có 4 phần: hậu trường, các vùng màn hình, ScreenTips và Quick Access Toolbar!',
 'Chốt lại: Backstage view là nơi tạo mới, lưu, mở, in và chia sẻ tài liệu!',
 'Màn hình Word có thẻ File, thanh truy cập nhanh, thanh tiêu đề, thẻ Ribbon, vùng soạn thảo…',
 'Đưa chuột vào nút lệnh sẽ hiện ScreenTip cho biết công dụng và phím tắt đó!',
 'Quick Access Toolbar giúp em chọn nhanh công cụ hay dùng. Làm bài nào! ⚡'];
})();
