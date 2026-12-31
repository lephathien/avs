// Bài 19: video kể chuyện + bé thực hành trên Word ảo
(function(){
const W=800,H=500;
const snd=k=>{try{beep(k)}catch(e){}};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const WHO={k:['📖','Người kể'],o:['🦉','Cú Bông'],s:['🐿️','Sóc Nâu']};

/* ---------- Word ảo ---------- */
const TIPS={save:['Save (Ctrl+S)','Lưu tài liệu.'],undo:['Undo (Ctrl+Z)','Hoàn tác: quay lại bước trước.'],redo:['Redo (Ctrl+Y)','Làm lại việc vừa hoàn tác.'],
 b:['Bold (Ctrl+B)','Làm chữ đậm.'],i:['Italic (Ctrl+I)','Làm chữ nghiêng.'],u:['Underline (Ctrl+U)','Gạch chân chữ.'],color:['Font Color','Đổi màu chữ.'],paste:['Paste (Ctrl+V)','Dán nội dung.'],
 file:['File','Mở Backstage view (hậu trường).'],qprint:['Quick Print','In nhanh tài liệu.'],open:['Open (Ctrl+O)','Mở tài liệu.'],new:['New (Ctrl+N)','Tạo tài liệu mới.'],rdisp:['Ribbon Display Options','Ẩn hoặc hiện thanh Ribbon.'],qatdd:['Customize Quick Access Toolbar','Thêm nút vào thanh truy cập nhanh.']};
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
 win.addEventListener('click',e=>{if(!ui.live)return;const tb=e.target.closest('[data-tip]');if(tb&&ui.tipHook)ui.tipHook(tb.dataset.tip);ui.click(e.target)});
 ui.key=k=>{const s=ui.st;if(k==='b'){if(s.sel){s.bold=!s.bold;ui.render();emit('bold')}}};
 ui.flash=t=>{const f=document.createElement('div');f.className='wv-flash';f.textContent=t;cam.appendChild(f);setTimeout(()=>f.remove(),1600)};
 ui.render();return ui}

/* ---------- Trình phát ---------- */
function mount(root,ep){
 root.innerHTML=`<div class="wv-scroll"><div class="wv-wrap"><div class="wv-stage"><div class="wv-cam"><div class="wv-hl"><span></span></div><div class="wv-tip"></div><div class="wv-cur"></div><div class="wv-keys"></div></div><div class="wv-blk"></div><div class="wv-card"></div></div></div></div>
 <div class="wv-cap"><span class="wv-av">🦉</span><div><b class="wv-who">Cú Bông</b><span class="wv-txt"></span></div></div>
 <div class="wv-ctl"><button class="btn ghost wv-pp" disabled>⏸</button><i class="wv-prog"><b></b></i><button class="btn ghost wv-re">⟲ Xem lại video</button></div>
 <div class="wv-task" hidden></div>`;
 const Q=s=>root.querySelector(s);const wrap=Q('.wv-wrap'),stage=Q('.wv-stage'),cam=Q('.wv-cam'),cur=Q('.wv-cur'),hl=Q('.wv-hl'),tip=Q('.wv-tip'),card=Q('.wv-card'),blk=Q('.wv-blk'),keys=Q('.wv-keys');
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
 async function act(a,r){const [op,x,y]=a;const el=['mv','ck','hv','hl','zm'].includes(op)?find(x):null;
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
  else if(op==='keys'){keys.innerHTML=x.split('+').map(k=>`<kbd>${esc(k.trim())}</kbd>`).join('<b>+</b>');keys.style.display='flex';await sleep(1700,r);keys.style.display='none'}
  else if(op==='type'){const st=ui.st;st.lines.splice(st.caret+1,0,'');st.caret++;const ln=st.caret;for(const c of [...x]){st.lines[ln]+=c;ui.render();await sleep(85,r)}}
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
  const draw=()=>{const s=T.steps[i]||{};box.innerHTML=`<b>${ep.chal?'🏆 Thử thách!':'✋ Tới lượt em!'}</b><ol>${T.steps.map((x,j)=>`<li class="${j<i?'ok':j===i?'now':''}">${j<i?'✅':j===i?'👉':'⬜'} ${esc(x.ask)}</li>`).join('')}</ol>`+
   (s.choice?`<div class="wv-ch">${s.choice.map((c,j)=>`<button class="btn ghost" data-c="${j}">${esc(c)}</button>`).join('')}</div>`:'')+
   (s.type!=null?`<div class="wv-ty"><input maxlength="24" placeholder="Gõ ở đây…" aria-label="Gõ chữ"><button class="btn sun" data-ty>✅ Xong</button></div>`:'')+
   (s.keys?`<div class="wv-ch"><button class="btn ghost" data-k>⌨️ ${esc(s.keys)}</button></div>`:'');
   box.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{if(+b.dataset.c===s.a)ui.on('choice');else{wrong++;snd('bad');b.disabled=true;say('o','Chưa đúng rồi. '+s.hint)}});
   const k=box.querySelector('[data-k]');if(k)k.onclick=()=>{ui.key('b');if(!ui.st.sel){snd('bad');say('o','Phải chọn chữ trước đã nha! '+s.hint)}};
   const inp=box.querySelector('.wv-ty input');if(inp){const st=ui.st;st.lines.splice(st.caret+1,0,s.type);st.caret++;const ln=st.caret;ui.render();
    inp.oninput=()=>{st.lines[ln]=s.type+inp.value;ui.render()};const fin=()=>{if(inp.value.trim())ui.on('typed');else{snd('bad');say('o','Em gõ ít nhất một chữ nha!')}};box.querySelector('[data-ty]').onclick=fin;inp.onkeydown=e=>{if(e.key==='Enter')fin()};setTimeout(()=>inp.focus(),50)}};
  const ask=()=>{wrong=0;hideHL();if(i>=T.steps.length)return finish();draw();say('o',T.steps[i].ask)};
  const kd=e=>{if(!alive()||!ui.live)return document.removeEventListener('keydown',kd);if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='b'){e.preventDefault();ui.key('b')}};document.addEventListener('keydown',kd);
  const match=(e,p)=>p.endsWith('*')?e.startsWith(p.slice(0,-1)):e===p;
  ui.on=e=>{const s=T.steps[i];if(s&&match(e,s.ev)){i++;snd('ok');hideHL();hideTip();say('o',['Giỏi quá! 🎉','Đúng rồi! 👏','Tuyệt vời! ⭐'][Math.floor(Math.random()*3)]);ui.done=true;setTimeout(()=>{if(alive())ask()},1100)}};
  ui.after=e=>{if(ui.done){ui.done=false;return}const s=T.steps[i];if(!s)return;if(e.length&&e.every(x=>(s.allow||[]).some(p=>match(x,p))))return;
   wrong++;snd('bad');say('o',(e.length?'Chưa đúng rồi. ':'Chỗ đó chưa phải nha. ')+s.hint);if(wrong>=2&&s.glow){ui.render();const el=find(s.glow);el&&showHL(el,'Bấm vào đây')}};
  ui.tipHook=k=>{showTip(k);ui.on&&ui.on('tip:'+k)};
  // ScreenTip khi rê chuột
  let hvT=null;cam.onmouseover=e=>{const b=e.target.closest('[data-tip]');clearTimeout(hvT);if(!b||!ui.live){hideTip();return}hvT=setTimeout(()=>{if(alive()&&b.isConnected){showTip(b.dataset.tip);ui.on&&ui.on('tip:'+b.dataset.tip)}},600)};
  ask()}
 function finish(){ui.on=null;ui.after=null;const p=IC3.prog();p.v19=p.v19||[];if(!p.v19.includes(ep.id))p.v19.push(ep.id);IC3.saveProg(p);
  snd('win');try{IC3.confetti()}catch(e){}
  ui.live=false;
  if(ep.chal){const got=p.v19.filter(x=>/^v\d+$/.test(x)).length;Q('.wv-task').innerHTML=`<div class="wv-final"><div class="pcs">${Array.from({length:10},(_,j)=>`<span class="${p.v19.includes('v'+(j+1))?'on':''}">🧩</span>`).join('')}</div><div class="card">🎂 THIỆP MỜI SINH NHẬT<br><small>Mời bạn đến dự <b>Sinh nhật</b> của Cú Bông!<br>Lúc 3 giờ chiều Chủ nhật · Nhớ đến đúng giờ nha! 🎈</small></div><b>Em đã ghép ${got}/10 mảnh thiệp. ${esc(ep.done)}</b></div>`}
  else Q('.wv-task').innerHTML=`<div class="wv-piece"><span>🧩</span><div><b>Em nhận được mảnh thiệp số ${ep.n}!</b><br>${esc(ep.done)}</div></div>`;
  say('o',ep.done);IC3.pass&&IC3.pass()}
 // bắt đầu: màn hình mở đầu
 if(ep.chal){Q('.wv-ctl').style.display='none';card.innerHTML=`<div class="wv-start"><div class="ep">🏆 Thử thách cuối</div><b>${esc(ep.title)}</b><button class="btn sun" data-go="task">▶ Bắt đầu</button></div>`;card.style.display='grid';card.querySelector('[data-go]').onclick=()=>{snd('tap');task()};say('o','Lần này không có phim mẫu. Em tự làm nha, Cú Bông tin em!');return}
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

const L4=['🎂 THIỆP MỜI SINH NHẬT','Mời bạn đến dự Sinh nhật của Cú Bông!','Lúc 3 giờ chiều Chủ nhật','Nhớ đến đúng giờ nha! 🎈'];
const intro=(e,t)=>['card',`<div class="wv-intro">${e}<br><b>${t}</b></div>`];
const sum=a=>['card',`<div class="wv-sum">${a.map(x=>`<span>${x}</span>`).join('')}</div>`];
EP.push(
{id:'v3',n:3,title:'Tấm thiệp chưa có tên?',
 v:[
 {who:'k',say:'Sáng hôm sau, Cú Bông mở máy. Bông lo lắng: mình đang mở đúng tấm thiệp chưa nhỉ?',a:[intro('🦉❓📄','Tấm thiệp chưa có tên?')]},
 {who:'s',say:'Nhìn trang giấy đi! À mà… trang giấy đâu có ghi tên tài liệu.',a:[['uncard'],['mv','.wv-page']]},
 {who:'o',say:'Mình biết rồi! Nhìn lên dải trên cùng, ở chính giữa nè.',a:[['zm','[data-z=title]',2],['hl','[data-z=title]','Thanh tiêu đề']]},
 {who:'o',say:'Đây là thanh tiêu đề (Title). Tên tài liệu hiện ở đây: Thiep moi sinh nhat!',a:[['mv','[data-z=title]']]},
 {who:'s',say:'Hay quá! Thế mấy cái nút nhỏ ở góc phải là gì vậy?',a:[['unhl'],['zo'],['w',600],['zm','[data-z=ctrl]',2.4],['hl','[data-z=ctrl]','3 nút điều khiển']]},
 {who:'o',say:'Nút gạch ngang là Thu nhỏ: cửa sổ chui xuống thanh Taskbar.',a:[['unhl'],['mv','[data-a=min]']]},
 {who:'o',say:'Nút ô vuông là Phóng to hoặc Khôi phục cửa sổ. Bấm thử nha!',a:[['ck','[data-a=max]'],['zo']]},
 {who:'o',say:'Cửa sổ nhỏ lại rồi. Bấm lần nữa là to ra đầy màn hình!',a:[['ck','[data-a=max]']]},
 {who:'o',say:'Giờ bấm Thu nhỏ… Cửa sổ trốn xuống Taskbar mất tiêu!',a:[['ck','[data-a=min]']]},
 {who:'o',say:'Muốn mở lại, bấm biểu tượng Word trên Taskbar nè.',a:[['hl','[data-a=tbw]','Word trên Taskbar'],['ck','[data-a=tbw]'],['unhl']]},
 {who:'s',say:'Còn nút X đỏ? Để tớ bấm thử…',a:[['mv','[data-a=close]'],['fn',u=>u.flash('⚠️ Khoan đã Sóc ơi!')]]},
 {who:'o',say:'Khoan! Nút X là Đóng Word. Thiệp chưa lưu mà đóng là mất hết đó!',a:[['hl','[data-a=close]','Đóng']]},
 {who:'o',say:'Nhớ nha: tên ở thanh tiêu đề, 3 nút ở góc phải: thu nhỏ, phóng to, đóng!',a:[['unhl'],sum(['<b>Thanh tiêu đề</b>: tên tài liệu','<b>—</b> thu nhỏ','<b>▢</b> phóng to','<b>✕</b> đóng'])],d:5000}],
 task:{steps:[
  {ask:'Bấm vào thanh tiêu đề, chỗ có tên tấm thiệp.',ev:'z:title',hint:'Tên thiệp nằm ở dải trên cùng, chính giữa.',glow:'[data-z=title]'},
  {ask:'Bấm nút Phóng to/Khôi phục (ô vuông) cho cửa sổ nhỏ lại.',ev:'win:max',hint:'Nút ô vuông ở góc trên bên phải.',glow:'[data-a=max]',allow:['z:*']},
  {ask:'Bấm nút Thu nhỏ (gạch ngang) để cửa sổ trốn xuống Taskbar.',ev:'win:min',hint:'Nút gạch ngang — ở góc trên bên phải.',glow:'[data-a=min]',allow:['win:max']},
  {ask:'Bấm biểu tượng Word trên Taskbar để mở lại thiệp.',ev:'win:restore',hint:'Biểu tượng W màu xanh ở thanh dưới cùng.',glow:'[data-a=tbw]'}]},
 done:'Em đã biết tìm tên thiệp và điều khiển cửa sổ Word!'},
{id:'v4',n:4,title:'Kho đồ nghề',
 v:[
 {who:'k',say:'Cú Bông muốn chèn một hình bánh kem vào thiệp. Nhưng nút chèn hình ở đâu?',a:[intro('🦉🧰🎂','Kho đồ nghề')]},
 {who:'o',say:'Word có cả một kho đồ nghề, chia thành từng ngăn tủ.',a:[['uncard'],['hl','[data-z=tabs]','Các thẻ Ribbon']]},
 {who:'o',say:'Mỗi ngăn tủ là một thẻ: Home, Insert, Design, Layout…',a:[['mv','[data-tab=home]'],['mv','[data-tab=insert]'],['mv','[data-tab=design]']]},
 {who:'o',say:'Còn dải nút to bên dưới là thanh Ribbon: đồ nghề trong ngăn đang mở.',a:[['unhl'],['hl','[data-z=ribbon]','Thanh Ribbon']]},
 {who:'o',say:'Ngăn Home có đồ nghề sửa chữ: B, I, U, phông chữ…',a:[['zm','[data-z=ribbon]',1.7]]},
 {who:'o',say:'Muốn chèn hình thì mở ngăn Insert. Bấm nè!',a:[['unhl'],['zo'],['ck','[data-tab=insert]']]},
 {who:'o',say:'Ribbon đổi sang đồ nghề chèn: Pictures, Table, Shapes…',a:[['hl','[data-z=ribbon]','Đồ nghề Insert'],['mv','[data-rb=pic]']]},
 {who:'s',say:'Để tớ thử bấm cái nút nhỏ ở góc phải trên cùng…',a:[['unhl'],['ck','[data-a=rdisp]']]},
 {who:'s',say:'Ôi! Thanh Ribbon biến mất rồi! Làm sao đây?',a:[['hl','[data-z=ribbon]']],d:3600},
 {who:'o',say:'Đừng lo! Đó là nút Hiển thị Ribbon. Bấm lại là Ribbon hiện ra.',a:[['unhl'],['zm','[data-a=rdisp]',2.2],['ck','[data-a=rdisp]'],['zo']]},
 {who:'o',say:'Xong việc thì về lại ngăn Home nha.',a:[['ck','[data-tab=home]']]},
 {who:'o',say:'Nhớ nha: thẻ là ngăn tủ, Ribbon là đồ nghề trong ngăn đó!',a:[sum(['<b>Thẻ</b> = ngăn tủ','<b>Ribbon</b> = đồ nghề','<b>⌃</b> ẩn/hiện Ribbon'])],d:5000}],
 task:{steps:[
  {ask:'Mở ngăn Insert để tìm đồ nghề chèn hình.',ev:'tab:insert',hint:'Thẻ Insert nằm ngay sau thẻ Home.',glow:'[data-tab=insert]'},
  {ask:'Giờ quay về ngăn Home nha.',ev:'tab:home',hint:'Thẻ Home nằm cạnh thẻ File.',glow:'[data-tab=home]',allow:['tab:*']},
  {ask:'Bấm nút Hiển thị Ribbon (⌃ ở góc phải trên) để ẩn Ribbon.',ev:'rib:hide',hint:'Nút ⌃ nằm bên trái nút thu nhỏ.',glow:'[data-a=rdisp]',allow:['tab:*']},
  {ask:'Bấm nút đó lần nữa để Ribbon hiện lại.',ev:'rib:show',hint:'Vẫn là nút ⌃ đó nha.',glow:'[data-a=rdisp]',allow:['tab:*']}]},
 done:'Em đã mở đúng ngăn đồ nghề cho Cú Bông!'},
{id:'v5',n:5,title:'Hai anh em con trỏ',
 v:[
 {who:'k',say:'Cú Bông muốn viết thêm giờ tổ chức tiệc vào thiệp.',a:[intro('🦉⌨️🖱️','Hai anh em con trỏ')]},
 {who:'s',say:'Ơ, trên màn hình có hai thứ: một vạch nhấp nháy và một mũi tên. Là gì vậy?',a:[['uncard'],['mv','[data-z=doc]']]},
 {who:'o',say:'Đó là hai anh em con trỏ! Người anh là vạch đứng nhấp nháy.',a:[['zm','.cr',2.6]]},
 {who:'o',say:'Anh tên là con trỏ soạn thảo. Gõ phím, chữ sẽ hiện đúng chỗ anh đứng.',a:[['hl','.cr','Con trỏ soạn thảo']]},
 {who:'o',say:'Người em là mũi tên, chạy theo tay em cầm chuột: con trỏ chuột.',a:[['unhl'],['zo'],['mv','[data-z=tabs]'],['mv','[data-z=status]']]},
 {who:'o',say:'Khi chạy vào trang giấy, em mũi tên biến thành chữ I đó!',a:[['mv','.wv-page']]},
 {who:'o',say:'Muốn viết ở đâu, em đưa chuột tới đó rồi bấm một cái.',a:[['ck','[data-l="1"]']]},
 {who:'o',say:'Anh con trỏ soạn thảo nhảy tới cuối dòng rồi! Giờ gõ phím nè…',a:[['zm','[data-l="1"]',1.8],['type','Lúc 3 giờ chiều Chủ nhật']]},
 {who:'s',say:'Tớ rê chuột tới chỗ khác rồi gõ, mà chữ vẫn hiện ở chỗ cũ!',a:[['zo'],['mv','[data-l="0"]']]},
 {who:'o',say:'Vì cậu chưa bấm chuột! Phải bấm thì anh soạn thảo mới chạy tới.',a:[['ck','[data-l="0"]'],['w',800],['ck','[data-l="2"]']]},
 {who:'o',say:'Nhớ nha: chuột chỉ đường, bấm một cái, con trỏ soạn thảo tới đó!',a:[sum(['<b>|</b> con trỏ soạn thảo','<b>➤ / I</b> con trỏ chuột','Bấm chuột = dời chỗ gõ'])],d:5000}],
 st:{},tst:{lines:L4.slice(0,3),caret:0},
 task:{steps:[
  {ask:'Bấm vào cuối dòng "Lúc 3 giờ chiều Chủ nhật" để đặt con trỏ soạn thảo.',ev:'caret:2',hint:'Bấm chuột đúng vào dòng thứ ba trên thiệp.',glow:'[data-l="2"]'},
  {ask:'Gõ tên em vào ô bên dưới. Chữ sẽ hiện lên thiệp!',type:'Người giúp: ',ev:'typed',hint:'Gõ tên em rồi bấm Xong.',allow:['caret:*','sel:*']}]},
 done:'Thiệp đã có tên em là người giúp Cú Bông!'},
{id:'v6',n:6,title:'Chiếc kính lúp',
 v:[
 {who:'k',say:'Chữ trên thiệp nhỏ xíu. Cú Bông phải nheo mắt mới đọc được.',a:[intro('🦉🔍👀','Chiếc kính lúp')]},
 {who:'s',say:'Hay mình mua kính lúp cho cậu nhé?',a:[['uncard']]},
 {who:'o',say:'Không cần đâu! Word có kính lúp sẵn. Nhìn xuống đáy cửa sổ nè.',a:[['hl','[data-z=status]','Thanh trạng thái']]},
 {who:'o',say:'Dải dưới cùng là thanh trạng thái. Bên trái cho biết trang mấy, bao nhiêu từ.',a:[['zm','[data-z=stinfo]',2.4],['mv','[data-z=stinfo]']]},
 {who:'o',say:'Bên phải có các nút chế độ xem: đọc, in, web.',a:[['unhl'],['zo'],['w',400],['zm','[data-z=views]',2.4],['hl','[data-z=views]','Chế độ xem']]},
 {who:'o',say:'Còn đây là kính lúp: thanh trượt Zoom, có nút − và +.',a:[['unhl'],['zm','[data-z=zoom]',2.4],['hl','[data-z=zoom]','Thanh Zoom']]},
 {who:'o',say:'Bấm + để phóng to chữ. Một lần… hai lần!',a:[['unhl'],['ck','[data-a="zm+"]'],['ck','[data-a="zm+"]'],['zo']]},
 {who:'o',say:'Chữ to rõ rồi, 120%! Đọc dễ ghê!',a:[['w',1200]]},
 {who:'s',say:'Vậy khi in, thiệp cũng to ra hả?',a:[]},
 {who:'o',say:'Không đâu! Zoom chỉ giúp mình nhìn rõ hơn, thiệp in ra vẫn vậy.',a:[['ck','[data-a="zm-"]'],['ck','[data-a="zm-"]']]},
 {who:'o',say:'Nhớ nha: thanh trạng thái ở đáy, kính lúp Zoom ở góc phải dưới!',a:[sum(['<b>Thanh trạng thái</b>: trang, số từ','<b>Chế độ xem</b>','<b>− Zoom +</b> phóng to, thu nhỏ'])],d:5000}],
 st:{lines:L4},
 task:{steps:[
  {ask:'Phóng to chữ lên 120% (bấm + hai lần).',ev:'zoom:120',hint:'Nút + nằm ở góc phải dưới cùng.',glow:'[data-a="zm+"]',allow:['zoom:*']},
  {ask:'Thu nhỏ về lại 100%.',ev:'zoom:100',hint:'Lần này bấm nút −.',glow:'[data-a="zm-"]',allow:['zoom:*']},
  {ask:'Bấm vào chỗ ghi số trang, số từ trên thanh trạng thái.',ev:'z:status',hint:'Nó nằm ở góc trái dưới cùng.',glow:'[data-z=stinfo]'},
  {ask:'Bấm một nút chế độ xem bất kỳ.',ev:'view',hint:'Các nút 📖 📄 🌐 nằm cạnh thanh Zoom.',glow:'[data-z=views]'}]},
 done:'Cú Bông đọc thiệp rõ mồn một nhờ em!'},
{id:'v7',n:7,title:'Nút biết nói',
 v:[
 {who:'k',say:'Cú Bông muốn tô đẹp chữ trên thiệp. Nhưng nhiều nút quá, Bông sợ bấm sai.',a:[intro('🦉🔘💬','Nút biết nói')]},
 {who:'s',say:'Cứ bấm đại đi! Bấm sai thì thôi.',a:[['uncard'],['zm','[data-z=ribbon]',1.8]]},
 {who:'o',say:'Không được! Mình có bí mật nè: các nút trong Word biết nói đó!',a:[]},
 {who:'o',say:'Đưa chuột tới nút B, rồi dừng yên một chút…',a:[['hv','[data-rb=b]']]},
 {who:'o',say:'Tèn ten! Một bảng nhỏ hiện ra, nút tự giới thiệu: Bold, làm chữ đậm.',a:[['hl','.wv-tip','ScreenTip']]},
 {who:'o',say:'Bảng nhỏ đó tên là ScreenTip, mẹo màn hình.',a:[['unhl']]},
 {who:'o',say:'Thử nút I: Italic, làm chữ nghiêng.',a:[['untip'],['hv','[data-rb=i]']]},
 {who:'o',say:'Còn nút U: Underline, gạch chân chữ.',a:[['untip'],['hv','[data-rb=u]']]},
 {who:'s',say:'Tớ rê chuột vèo vèo mà chẳng thấy bảng nào hiện cả!',a:[['untip'],['mv','[data-rb=paste]'],['mv','[data-rb=color]'],['mv','[data-rb=b]']]},
 {who:'o',say:'Phải dừng chuột yên khoảng một giây thì nút mới "nói" nha!',a:[['hv','[data-rb=color]']]},
 {who:'o',say:'Nhớ nha: dừng chuột trên nút để đọc tên và công dụng!',a:[['untip'],['zo'],sum(['Dừng chuột trên nút','→ hiện <b>ScreenTip</b>','Tên + công dụng'])],d:5000}],
 st:{lines:L4},
 task:{steps:[
  {ask:'Tìm nút Underline (gạch chân): rê chuột đọc ScreenTip rồi bấm đúng nút đó.',ev:'btn:u',hint:'Dừng chuột trên từng nút để đọc tên nha.',glow:'[data-rb=u]',allow:['tip:*']},
  {ask:'Tìm và bấm nút Italic (chữ nghiêng).',ev:'btn:i',hint:'Đọc ScreenTip để tìm Italic.',glow:'[data-rb=i]',allow:['tip:*','btn:u']},
  {ask:'Tìm và bấm nút Font Color (màu chữ).',ev:'btn:color',hint:'Nút Font Color là chữ A có gạch đỏ.',glow:'[data-rb=color]',allow:['tip:*','btn:u','btn:i']}]},
 done:'Em đã nghe được các nút biết nói!'},
{id:'v8',n:8,title:'Mật mã Ctrl + B',
 v:[
 {who:'k',say:'Cú Bông muốn chữ "Sinh nhật" thật nổi bật, và làm thật nhanh!',a:[intro('🦉🔐⌨️','Mật mã Ctrl + B')]},
 {who:'o',say:'Hôm qua nút B tự giới thiệu. Nghe lại kỹ nha…',a:[['uncard'],['zm','[data-z=ribbon]',1.8],['hv','[data-rb=b]']]},
 {who:'o',say:'Thấy chữ trong ngoặc không? Ctrl+B. Đó là mật mã, tức phím tắt!',a:[['hl','.wv-tip','Phím tắt']]},
 {who:'o',say:'Đầu tiên, bấm vào chữ "Sinh nhật" để chọn nó.',a:[['unhl'],['untip'],['zo'],['ck','[data-w]']]},
 {who:'o',say:'Chữ được tô xanh là đã chọn. Giờ đọc mật mã: giữ Ctrl, nhấn B!',a:[['zm','[data-w]',2],['keys','Ctrl + B'],['fn',u=>u.key('b')]]},
 {who:'o',say:'Tách! Chữ "Sinh nhật" đậm lên liền. Nhanh hơn đi tìm nút nhiều!',a:[['w',800],['zo']]},
 {who:'o',say:'Nút I có mật mã Ctrl+I, nút U có mật mã Ctrl+U.',a:[['zm','[data-z=ribbon]',1.8],['hv','[data-rb=i]'],['untip'],['hv','[data-rb=u]'],['untip']]},
 {who:'s',say:'Tớ nhấn B trước rồi mới nhấn Ctrl, chẳng thấy gì cả!',a:[['zo']]},
 {who:'o',say:'Phải giữ Ctrl trước, rồi mới nhấn B nha. Ctrl như chìa khoá mở cửa!',a:[['keys','Ctrl + B']]},
 {who:'o',say:'Nhớ nha: ScreenTip cho biết mật mã phím tắt!',a:[sum(['<b>Ctrl + B</b> đậm','<b>Ctrl + I</b> nghiêng','<b>Ctrl + U</b> gạch chân'])],d:5000}],
 st:{lines:L4},
 task:{steps:[
  {ask:'Dừng chuột trên nút I để đọc mật mã của nó.',ev:'tip:i',hint:'Nút I nằm cạnh nút B.',glow:'[data-rb=i]',allow:['tip:*']},
  {ask:'Mật mã làm chữ nghiêng là gì?',choice:['Ctrl + I','Ctrl + B','Ctrl + U'],a:0,ev:'choice',hint:'Xem lại ScreenTip của nút I nha.'},
  {ask:'Bấm vào chữ "Sinh nhật" để chọn nó.',ev:'sel:word',hint:'Chữ "Sinh nhật" ở dòng thứ hai.',glow:'[data-w]',allow:['tip:*']},
  {ask:'Nhấn Ctrl + B để làm chữ đậm (hoặc bấm nút ⌨️ bên dưới).',keys:'Ctrl + B',ev:'bold',hint:'Giữ Ctrl rồi nhấn B.',allow:['tip:*','btn:*','sel:*']}]},
 done:'Em đã dùng mật mã Ctrl + B thật giỏi!'},
{id:'v9',n:9,title:'Chiếc túi thần kỳ',
 v:[
 {who:'k',say:'Cú Bông đang sửa thiệp thì… ối! Lỡ tay xoá mất một dòng!',a:[intro('🦉👜✨','Chiếc túi thần kỳ'),['w',1500],['uncard'],['fn',u=>{u.st.del=true;u.render();u.flash('Ối! Mất dòng rồi!')}]]},
 {who:'s',say:'Dòng "Lúc 3 giờ chiều" biến mất rồi! Phải gõ lại từ đầu sao?',a:[['mv','.wv-page']]},
 {who:'o',say:'Bình tĩnh! Mình có chiếc túi thần kỳ ở góc trái trên cùng.',a:[['zm','[data-z=qat]',2.6],['hl','[data-z=qat]','Quick Access Toolbar']]},
 {who:'o',say:'Đó là Quick Access Toolbar: thanh công cụ truy cập nhanh.',a:[]},
 {who:'o',say:'Nút mũi tên cong sang trái là Hoàn tác (Undo): quay lại bước trước.',a:[['unhl'],['hv','[data-q=undo]']]},
 {who:'o',say:'Bấm một cái…',a:[['untip'],['ck','[data-q=undo]'],['zo']]},
 {who:'o',say:'Dòng chữ quay về rồi! Túi thần kỳ cứu mình!',a:[['hl','[data-l="2"]','Đã lấy lại!']]},
 {who:'o',say:'Còn nút đĩa mềm là Lưu (Save). Bấm để cất thiệp cho an toàn.',a:[['unhl'],['zm','[data-z=qat]',2.6],['ck','[data-q=save]']]},
 {who:'s',say:'Tớ bấm mũi tên cong bên phải, dòng chữ lại biến mất!',a:[['ck','[data-q=redo]']]},
 {who:'o',say:'Đó là Redo, làm lại việc vừa hoàn tác. Bấm Undo là lấy lại nha!',a:[['ck','[data-q=undo]'],['zo']]},
 {who:'o',say:'Nhớ nha: túi thần kỳ ở góc trái trên, có Lưu và Hoàn tác!',a:[sum(['<b>💾</b> Lưu','<b>↶</b> Hoàn tác (Undo)','<b>↷</b> Làm lại (Redo)'])],d:5000}],
 st:{lines:L4,bold:true},tst:{lines:L4,bold:true,del:true},
 task:{steps:[
  {ask:'Ối, dòng "Lúc 3 giờ chiều" bị xoá! Bấm Hoàn tác để lấy lại.',ev:'undo',hint:'Hoàn tác là mũi tên cong sang trái ↶ ở góc trái trên.',glow:'[data-q=undo]',allow:['tip:*']},
  {ask:'Bấm nút Lưu trên thanh truy cập nhanh.',ev:'save',hint:'Nút Lưu có hình đĩa mềm 💾.',glow:'[data-q=save]',allow:['tip:*','undo','redo']}]},
 done:'Em đã cứu tấm thiệp bằng chiếc túi thần kỳ!'},
{id:'v10',n:10,title:'Thêm đồ vào túi',
 v:[
 {who:'k',say:'Thiệp xong rồi! Cú Bông muốn in thật nhiều tấm để mời cả lớp.',a:[intro('🦉🖨️🎉','Thêm đồ vào túi')]},
 {who:'s',say:'Mỗi lần in lại vào File rồi Print… mỏi tay quá!',a:[['uncard'],['ck','[data-z=file]'],['ck','[data-bs=print]'],['ck','[data-z=back]']]},
 {who:'o',say:'Mình bỏ nút In vào túi thần kỳ luôn! Túi này tự thêm đồ được.',a:[['zm','[data-z=qat]',2.4],['hl','[data-z=qat]','Quick Access Toolbar']]},
 {who:'o',say:'Bấm mũi tên nhỏ ở cuối thanh…',a:[['unhl'],['ck','[data-a=qatdd]']]},
 {who:'o',say:'Một danh sách hiện ra. Nút có dấu ✔ là đang ở trong túi.',a:[['hl','.wv-ddm','Danh sách nút']]},
 {who:'o',say:'Chọn Quick Print, tức là In nhanh.',a:[['unhl'],['ck','[data-qa=qprint]']]},
 {who:'o',say:'Nhìn nè! Nút máy in đã nằm trong túi rồi!',a:[['hl','[data-q=qprint]','In nhanh']]},
 {who:'o',say:'Bấm thử… Máy in chạy rè rè!',a:[['unhl'],['ck','[data-q=qprint]'],['zo']]},
 {who:'s',say:'Nếu tớ muốn bỏ nút đó ra khỏi túi thì sao?',a:[]},
 {who:'o',say:'Mở lại danh sách, bấm vào nút có dấu ✔ là bỏ ra được.',a:[['zm','[data-z=qat]',2.4],['ck','[data-a=qatdd]'],['hl','[data-qa=qprint]','Bỏ chọn'],['w',800],['unhl'],['ck','[data-a=qatdd]'],['zo']]},
 {who:'o',say:'Nhớ nha: mũi tên nhỏ → chọn nút → nút vào túi thần kỳ!',a:[sum(['Bấm <b>▾</b>','Chọn nút','Nút hiện trên thanh'])],d:5000}],
 st:{lines:L4,bold:true},
 task:{steps:[
  {ask:'Thêm nút In nhanh (Quick Print) vào thanh truy cập nhanh.',ev:'qat:add:qprint',hint:'Bấm mũi tên nhỏ ▾ ở cuối thanh, rồi chọn Quick Print.',glow:'[data-a=qatdd]',allow:['qat:menu','tip:*']},
  {ask:'Bấm nút In nhanh vừa thêm để in thiệp.',ev:'print',hint:'Nút máy in 🖨️ mới nằm trên thanh góc trái.',glow:'[data-q=qprint]',allow:['tip:*']}]},
 done:'Thiệp đã in xong để mời cả lớp. Cảm ơn em!'}
);
const CHAL={id:'final',n:11,chal:true,title:'Hoàn thành tấm thiệp',v:[],
 st:{lines:L4,del:true},
 task:{steps:[
  {ask:'Ối, mất một dòng! Lấy lại dòng chữ bị xoá.',ev:'undo',hint:'Dùng nút Hoàn tác ↶ trên thanh góc trái.',glow:'[data-q=undo]',allow:['tip:*']},
  {ask:'Chọn chữ "Sinh nhật".',ev:'sel:word',hint:'Bấm vào chữ "Sinh nhật" ở dòng thứ hai.',glow:'[data-w]',allow:['tip:*','caret:*']},
  {ask:'Làm chữ "Sinh nhật" đậm lên.',keys:'Ctrl + B',ev:'bold',hint:'Nhấn Ctrl + B hoặc bấm nút B.',glow:'[data-rb=b]',allow:['tip:*','btn:*','sel:*']},
  {ask:'Phóng to trang lên 120% để kiểm tra.',ev:'zoom:120',hint:'Dùng nút + ở thanh Zoom góc phải dưới.',glow:'[data-a="zm+"]',allow:['zoom:*']},
  {ask:'Thêm nút In nhanh vào thanh truy cập nhanh.',ev:'qat:add:qprint',hint:'Bấm ▾ ở cuối thanh góc trái, chọn Quick Print.',glow:'[data-a=qatdd]',allow:['qat:menu','tip:*','zoom:*']},
  {ask:'In thiệp bằng nút In nhanh.',ev:'print',hint:'Nút 🖨️ trên thanh góc trái.',glow:'[data-q=qprint]',allow:['tip:*']},
  {ask:'Cuối cùng, lưu thiệp lại.',ev:'save',hint:'Nút 💾 hoặc File → Save.',glow:'[data-q=save]',allow:['tip:*','bs:*']}]},
 done:'Tấm thiệp sinh nhật hoàn thành! Cú Bông cảm ơn em nhiều lắm 🎉'};
const vidSlide=ep=>{ep.skip=()=>isDone(ep.id);return{h:`🎬 Tập ${ep.n}: ${ep.title}`,html:`<div class="wv" id="wv-${ep.id}"></div>`,init:()=>mount(document.getElementById('wv-'+ep.id),ep),gate:true,done:()=>isDone(ep.id)}};

const L=(window.MORE_LESSONS||[]).find(l=>l.id==='b19');if(!L)return;
L.gameAfterLesson=true; // học xong Bài 19 là mở game, không cần trắc nghiệm
const V=k=>vidSlide(EP[k]);
L.slides=[{s:'18-17',q:1},{s:'18-18',q:1},V(0),V(1),{s:'18-19',w:8},V(2),V(3),V(4),V(5),{s:'18-20',w:12},V(6),V(7),{s:'18-21',w:8},V(8),V(9),{s:'18-22',w:8},
 {h:'🏆 Thử thách cuối',html:'<div class="wv" id="wv-final"></div>',init:()=>mount(document.getElementById('wv-final'),CHAL),gate:true,done:()=>isDone('final'),w:3}];
L.slides.forEach(x=>{if(x.gate&&!x.w)x.w=3});
L.quiz=[
 {t:'one',q:'Backstage view (hậu trường) là nơi để làm gì?',o:['Tạo, mở, lưu, in và chia sẻ tài liệu','Chỉ để gõ chữ','Chỉ để chèn hình','Để chơi game'],a:0},
 {t:'one',q:'Muốn vào Backstage view, em bấm thẻ nào?',o:['File','Home','Insert','View'],a:0},
 {t:'one',q:'Muốn rời Backstage view về trang soạn thảo, em bấm gì?',o:['Mũi tên ← ở góc trên bên trái','Nút Đóng ✕','Phím Delete','Thẻ Insert'],a:0},
 {t:'one',q:'Muốn in tài liệu, trong Backstage view em chọn mục nào?',o:['Print','Open','New','Share'],a:0},
 {t:'match',q:'Nối mỗi mục trong Backstage view với việc của nó.',p:[['New','Tạo tài liệu mới'],['Open','Mở tài liệu đã có'],['Save','Lưu tài liệu'],['Share','Chia sẻ tài liệu']]},
 {t:'one',q:'Tên tài liệu hiển thị ở đâu?',o:['Thanh tiêu đề (Title)','Thanh trạng thái','Thanh Ribbon','Vùng soạn thảo'],a:0},
 {t:'multi',q:'Những nút nào nằm ở góc phải trên của cửa sổ Word? (chọn 3)',o:['Thu nhỏ (Minimize)','Phóng to/Khôi phục (Maximize/Restore)','Đóng (Close)','Chữ đậm (Bold)'],a:[0,1,2]},
 {t:'one',q:'Khi em bấm thẻ Insert, thanh Ribbon sẽ thế nào?',o:['Hiện các nút lệnh của thẻ Insert','Biến mất mãi mãi','Đóng Word','Không thay đổi gì'],a:0},
 {t:'one',q:'Vạch đứng nhấp nháy trên trang giấy, nơi chữ sẽ hiện ra khi gõ, gọi là gì?',o:['Con trỏ soạn thảo (Insertion point)','Con trỏ chuột (Mouse cursor)','Thanh cuộn','Thanh Zoom'],a:0},
 {t:'one',q:'Muốn phóng to trang để nhìn chữ rõ hơn, em dùng gì?',o:['Thanh trượt Zoom (Zoom slider)','Thanh tiêu đề','Nút Đóng','Thẻ File'],a:0},
 {t:'one',q:'Số trang và số từ của tài liệu được hiện ở đâu?',o:['Thanh trạng thái (Status bar)','Thanh tiêu đề','Thẻ Home','Backstage view'],a:0},
 {t:'one',q:'Bảng nhỏ hiện ra khi em dừng chuột trên một nút lệnh gọi là gì?',o:['ScreenTips','Templates','Ribbon','Taskbar'],a:0},
 {t:'one',q:'ScreenTip của nút B cho biết phím tắt làm chữ đậm là gì?',o:['Ctrl + B','Ctrl + I','Ctrl + U','Ctrl + S'],a:0},
 {t:'one',q:'Trên Quick Access Toolbar, nút mũi tên cong sang trái ↶ dùng để làm gì?',o:['Hoàn tác (Undo): quay lại bước trước','Lưu tài liệu','In tài liệu','Đóng Word'],a:0},
 {t:'one',q:'Muốn thêm một nút vào Quick Access Toolbar, em bấm vào đâu?',o:['Mũi tên nhỏ ▾ ở cuối thanh','Thanh tiêu đề','Thanh trạng thái','Nút Đóng'],a:0}
];
/* Gộp thêm câu trắc nghiệm của Bài 18 vào Bài 19 (ôn cả hai bài) */
const B18=(window.MORE_LESSONS||[]).find(l=>l.id==='b18');if(B18)L.quiz=L.quiz.concat(B18.quiz);
window.MORE_SAY.b19=[
 'Bài 19! Hôm nay mình cùng Cú Bông làm thiệp sinh nhật trong Word nha 🎂',
 'Bài có 4 phần: hậu trường, các vùng màn hình, ScreenTips và Quick Access Toolbar!',
 'Tập 1: bấm ▶ Xem phim, rồi giúp Cú Bông mở cánh cửa bí mật nha!',
 'Tập 2: dẫn Cú Bông đi thăm năm căn phòng trong hậu trường!',
 'Chốt lại: Backstage view là nơi tạo mới, mở, lưu, in và chia sẻ tài liệu!',
 'Tập 3: tìm tên tấm thiệp và các nút điều khiển cửa sổ!',
 'Tập 4: mở kho đồ nghề của Word!',
 'Tập 5: làm quen hai anh em con trỏ!',
 'Tập 6: chiếc kính lúp Zoom và thanh trạng thái!',
 'Chốt lại: đây là các vùng trên màn hình Word. Em nhận ra bao nhiêu vùng rồi?',
 'Tập 7: những chiếc nút biết nói!',
 'Tập 8: giải mật mã phím tắt!',
 'Chốt lại: ScreenTip cho biết tên, công dụng và phím tắt của nút!',
 'Tập 9: chiếc túi thần kỳ Quick Access Toolbar!',
 'Tập 10: tự thêm nút vào túi thần kỳ!',
 'Chốt lại: Quick Access Toolbar chứa các nút em hay dùng nhất!',
 'Thử thách cuối! Em tự hoàn thành tấm thiệp, không có phim mẫu nha 🏆'];
})();
