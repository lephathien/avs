/* Game mini vừa học vừa chơi: dùng chung kho câu hỏi của các bài học */
(function(){
const G={};window.GAMES=G;
let C;                      // window.IC3, nạp lúc mở game
let timers=[],raf=null,keyH=null,music=null;
const $=s=>document.querySelector(s);

/* ================= ÂM THANH ================= */
let AC,master;
function ac(){if(!AC){AC=new (window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.gain.value=.9;master.connect(AC.destination)}if(AC.state==='suspended')AC.resume();return AC}
const on=()=>C&&C.sound();
function tone(f,t,d,type='triangle',v=.2,dest){const a=ac(),o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,a.currentTime+t);g.gain.setValueAtTime(.0001,a.currentTime+t);g.gain.exponentialRampToValueAtTime(v,a.currentTime+t+.015);g.gain.exponentialRampToValueAtTime(.0001,a.currentTime+t+d);o.connect(g).connect(dest||master);o.start(a.currentTime+t);o.stop(a.currentTime+t+d+.05);return o}
function noise(t,d,v=.3,hp=800){const a=ac(),n=a.sampleRate*d,b=a.createBuffer(1,n,a.sampleRate),ch=b.getChannelData(0);for(let i=0;i<n;i++)ch[i]=(Math.random()*2-1)*(1-i/n);const s=a.createBufferSource();s.buffer=b;const f=a.createBiquadFilter();f.type='highpass';f.frequency.value=hp;const g=a.createGain();g.gain.value=v;s.connect(f).connect(g).connect(master);s.start(a.currentTime+t)}
const SFX={
 ok(){[784,988,1319].forEach((f,i)=>tone(f,i*.07,.18,'square',.08));tone(1568,.21,.3,'triangle',.12)},
 bad(){tone(220,0,.18,'sawtooth',.12);tone(165,.15,.3,'sawtooth',.12)},
 pop(){noise(0,.12,.5,1500);tone(900,0,.06,'square',.06)},
 tick(){tone(1800,0,.03,'square',.05)},
 whoosh(){noise(0,.4,.25,300);const o=tone(300,0,.4,'sawtooth',.05);o.frequency.exponentialRampToValueAtTime(1200,AC.currentTime+.4)},
 crash(){noise(0,.5,.5,100);tone(90,0,.4,'square',.12)},
 piece(){tone(660,0,.08,'triangle',.15);tone(990,.06,.12,'triangle',.15)},
 coin(){tone(988,0,.08,'square',.08);tone(1319,.08,.25,'square',.08)},
 win(){[523,659,784,1047,784,1047].forEach((f,i)=>tone(f,i*.12,.25,'square',.08));tone(1047,.75,.8,'triangle',.15)},
 lose(){[523,466,415,392].forEach((f,i)=>tone(f,i*.22,.3,'triangle',.15))},
 bell(){[0,.9].forEach(t=>[[880,1],[1760,.5],[2430,.35],[3520,.2],[4950,.12]].forEach(([f,v])=>tone(f,t,2.2,'sine',.16*v)));noise(0,.08,.25,3000)},
 go(){[0,.5,1].forEach(t=>tone(440,t,.25,'square',.1));tone(880,1.5,.6,'square',.12)}
};
function sfx(k){if(!on())return;try{SFX[k]()}catch(e){}}

/* nhạc nền vui nhộn, tự sinh */
const SONGS={
 happy:{bpm:132,mel:[72,76,79,76,74,77,81,77,72,76,79,84,83,79,76,74],bass:[48,48,53,53,48,48,55,55]},
 race:{bpm:168,mel:[76,76,79,76,81,79,76,74,76,76,79,83,81,79,76,79],bass:[45,45,45,52,43,43,43,50]},
 calm:{bpm:108,mel:[67,72,76,72,69,72,77,72,67,71,74,79,77,74,71,67],bass:[48,48,45,45,41,41,43,43]},
 tense:{bpm:120,mel:[69,0,72,0,76,0,72,0,68,0,71,0,76,0,71,0],bass:[45,45,45,45,44,44,44,44]}};
const mf=n=>440*2**((n-69)/12);
function startMusic(name){stopMusic();if(!on()||!G.musicOn)return;try{ac()}catch(e){return}const S=SONGS[name]||SONGS.happy;const step=60/S.bpm/2;let i=0;const bus=AC.createGain();bus.gain.value=.35;bus.connect(master);
 const tick=()=>{if(!on()||!G.musicOn)return;const n=S.mel[i%S.mel.length];if(n)tone(mf(n),0,step*.9,'square',.05,bus);if(i%2===0){const b=S.bass[(i/2|0)%S.bass.length];tone(mf(b),0,step*1.8,'triangle',.12,bus)}if(i%4===0)noise(0,.05,.06,4000);if(i%8===4)noise(0,.12,.08,1200);i++};
 tick();music={id:setInterval(tick,step*1000),bus}}
function stopMusic(){if(music){clearInterval(music.id);try{music.bus.disconnect()}catch(e){}music=null}}
G.musicOn=(()=>{try{return localStorage.getItem('ic3nhi_music')!=='0'}catch(e){return true}})();

/* ================= KHO CÂU HỎI ================= */
const strip=h=>String(h).replace(/<[^>]*>/g,'').trim();
function bank(lid){const Ls=lid==='all'?C.LESSONS:C.LESSONS.filter(l=>l.id===lid);const out=[];
 Ls.forEach(L=>L.quiz.forEach(q=>{
  if(q.t==='one'&&!q.img)out.push({q:q.q,o:q.o.slice(),a:q.a});
  if(q.t==='multi'){const good=q.a[Math.random()*q.a.length|0];const wr=q.o.map((_,k)=>k).filter(k=>!q.a.includes(k));const ks=C.shuffle([good,...wr]).slice(0,4);if(!ks.includes(good))ks[0]=good;out.push({q:q.q.replace(/\(chọn \d\)/,'(chọn 1 đáp án đúng)'),o:ks.map(k=>q.o[k]),a:ks.indexOf(good)})}
  if(q.t==='match')q.p.forEach((p,k)=>{const others=C.shuffle(q.p.map((_,j)=>j).filter(j=>j!==k)).slice(0,2);const ks=C.shuffle([k,...others]);out.push({q:`"${strip(p[0])}" nối với ý nào?`,o:ks.map(j=>q.p[j][1]),a:ks.indexOf(k)})});
  if(q.t==='order')out.push({q:q.q.replace('Sắp xếp','Bước đầu tiên khi'),o:C.shuffle(q.o.slice()).slice(0,3).concat([]),a:-1,first:q.o[0]});
 }));
 // câu "bước đầu tiên": đảm bảo đáp án đúng có mặt
 out.forEach(x=>{if(x.first){x.q='Bước đầu tiên là gì? ('+x.q.replace(/^Bước đầu tiên khi\s*/,'')+')';if(!x.o.includes(x.first))x.o[0]=x.first;x.o=C.shuffle(x.o);x.a=x.o.indexOf(x.first)}});
 return C.shuffle(out)}
// trộn đáp án, giữ đáp án đúng, cắt còn n lựa chọn
function prep(q,n){let ks=q.o.map((_,k)=>k);const wr=C.shuffle(ks.filter(k=>k!==q.a)).slice(0,n-1);ks=C.shuffle([q.a,...wr]);return{q:q.q,o:ks.map(k=>q.o[k]),a:ks.indexOf(q.a)}}

const KEYWORDS={
 b14:[['BROWSER','Chương trình giúp em truy cập các trang Web (Trình duyệt Web)'],['URL','Địa chỉ duy nhất của mỗi trang Web'],['ADDRESS BAR','Nơi nhập địa chỉ trang Web, ở phần đầu cửa sổ trình duyệt'],['SEARCH BOX','Khung để gõ từ khoá tìm kiếm'],['SAFARI','Trình duyệt Web của Apple'],['FIREFOX','Trình duyệt Web của Mozilla'],['CHROME','Trình duyệt Web của Google'],['EDGE','Trình duyệt Web của Microsoft'],['TITLE','Tiêu đề trang Web, mô tả ngắn gọn nội dung trang'],['ENTER','Phím em nhấn sau khi gõ URL']],
 b15:[['TAB','Thẻ trình duyệt, giúp mở nhiều trang Web cùng lúc'],['NEW TAB','Ctrl + T dùng để mở cái này'],['CLOSE','Ctrl + W dùng để làm việc này với thẻ (tiếng Anh)'],['WINDOW','Cửa sổ trình duyệt (tiếng Anh)'],['BROWSER','Trình duyệt Web (tiếng Anh)']],
 b17:[['TEXT','Văn bản, thông tin làm từ chữ viết và kí tự (tiếng Anh)'],['IMAGE','Hình ảnh, những gì ta thấy bằng mắt (tiếng Anh)'],['FONT','Phông chữ (tiếng Anh)'],['FORMAT','Định dạng, làm đẹp tài liệu (tiếng Anh)'],['DOCUMENT','Tài liệu (tiếng Anh)'],['PRESENTATION','Bản trình chiếu (tiếng Anh)'],['SLIDE','Một trang chiếu trong bản trình chiếu'],['FILE','Tập tin, tài liệu tạo ra từ chương trình máy tính'],['POWERPOINT','Phần mềm tạo bản trình chiếu của Microsoft']],
 b16:[['HISTORY','Lịch sử duyệt Web, mở bằng Ctrl + H'],['BOOKMARKS','Tên của tính năng đánh dấu trang trong Google Chrome'],['FAVORITES','Tên của tính năng đánh dấu trang trong Microsoft Edge'],['DONE','Nút em chọn để hoàn thành đánh dấu trang'],['FOLDER','Thư mục để cất trang đã đánh dấu (tiếng Anh)'],['BOOKMARK BAR','Thanh chứa các trang Web đã được đánh dấu']]};
const PUZZLE_IMG={b14:'s14',b15:'s20',b16:'s29',all:'s12'};

/* ================= KHUNG CHUNG ================= */
const GAMELIST=[
 {id:'xep-hinh',hidden:true,name:'Xếp hình bí ẩn',icon:'🧩',color:'linear-gradient(135deg,#ff9f43,#ff6b8b)',desc:'Trả lời đúng để nhận mảnh ghép, ghép lại thành bức tranh trong bài học.'},
 {id:'dua-xe',lesson:'b14',name:'Đua xe tri thức',icon:'🏎️',color:'linear-gradient(135deg,#ff4d4d,#ff9f43)',desc:'Lái xe vào làn có đáp án đúng để tăng tốc, về đích trước xe Robot!'},
 {id:'ban-bong',hidden:true,name:'Bắn bóng bay',icon:'🎈',color:'linear-gradient(135deg,#8a6cff,#ff6bd5)',desc:'Chạm vào quả bóng mang đáp án đúng trước khi bóng bay mất!'},
 {id:'vong-quay',lesson:'b15',name:'Vòng quay may mắn',icon:'🎡',color:'linear-gradient(135deg,#2ecf9a,#3aa0ff)',desc:'Quay vòng quay, đoán từng chữ cái của từ khoá tin học.'},
 {id:'chuong-vang',lesson:'b16',name:'Leo tháp chuông vàng',icon:'🔔',color:'linear-gradient(135deg,#ffc93c,#ff9f43)',desc:'Trả lời đúng liên tiếp để leo lên đỉnh tháp và rung chuông vàng!'},
 {id:'vong-quay-17',type:'vong-quay',lesson:'b17',name:'Vòng quay từ khoá',icon:'🎯',color:'linear-gradient(135deg,#8a6cff,#c06cff)',desc:'Quay vòng quay, đoán từ khoá tiếng Anh về tài liệu và bản trình chiếu.'},
 {id:'dua-xe-17',type:'dua-xe',lesson:'b17',name:'Đua xe tri thức',icon:'🏎️',color:'linear-gradient(135deg,#ff4d4d,#ff9f43)',desc:'Lái xe vào làn có đáp án đúng để tăng tốc, về đích trước xe Robot!'},
 {id:'chuong-vang-17',type:'chuong-vang',lesson:'b17',name:'Leo tháp chuông vàng',icon:'🔔',color:'linear-gradient(135deg,#ffc93c,#ff9f43)',desc:'Trả lời đúng liên tiếp để leo lên đỉnh tháp và rung chuông vàng!'},
 {id:'ban-bong-17',type:'ban-bong',lesson:'b17',name:'Bắn bóng bay',icon:'🎈',color:'linear-gradient(135deg,#8a6cff,#ff6bd5)',desc:'Chạm vào quả bóng mang đáp án đúng trước khi bóng bay mất!'}];
G.list=GAMELIST.filter(g=>!g.hidden);   // bỏ hidden:true để mở lại game
const done=lid=>{const p=C.prog();const ok=id=>!!(p.lessons[id]&&p.lessons[id].perfect);return lid==='all'?C.LESSONS.every(l=>ok(l.id)):ok(lid)};
G.anyDone=()=>{C=C||window.IC3;return C.LESSONS.some(l=>done(l.id))};
G.unlocked=g=>{C=C||window.IC3;return done(g.lesson)};
G.lessonName=g=>{C=C||window.IC3;const L=C.LESSONS.find(l=>l.id===g.lesson);return L?L.n:''};
function stop(){if(G._rs){removeEventListener('resize',G._rs);G._rs=null}timers.forEach(t=>{clearInterval(t);clearTimeout(t)});timers=[];if(raf)cancelAnimationFrame(raf);raf=null;if(keyH)removeEventListener('keydown',keyH);keyH=null;stopMusic()}
G.stop=stop;
const later=(f,ms)=>{const t=setTimeout(f,ms);timers.push(t);return t};
const every=(f,ms)=>{const t=setInterval(f,ms);timers.push(t);return t};
function saveBest(gid,lid,score){const p=C.prog();p.games=p.games||{};const k=gid+':'+lid;const old=p.games[k]||0;if(score>old)p.games[k]=score;C.saveProg(p);return{best:Math.max(old,score),rec:score>old&&old>0}}
G.best=gid=>{const p=C.prog();const g=p.games||{};return Math.max(0,...Object.keys(g).filter(k=>k.startsWith(gid+':')).map(k=>g[k]))};

function shell(g,lid,inner){const L=lid==='all'?'Tất cả bài học':C.LESSONS.find(l=>l.id===lid).n;
 C.app.innerHTML=`<div class="gm-top"><button class="btn ghost" id="gback">← Game</button><span class="chip">${g.icon} ${g.name}</span><span class="chip">📚 ${L}</span><span class="sp"></span><button class="chip" id="gmus">${G.musicOn?'🎵 Nhạc: bật':'🔇 Nhạc: tắt'}</button></div><div class="gm-stage" style="--gc:${g.color}">${inner}</div>`;
 $('#gback').onclick=()=>{stop();C.go('game-'+g.id)};
 $('#gmus').onclick=()=>{G.musicOn=!G.musicOn;try{localStorage.setItem('ic3nhi_music',G.musicOn?'1':'0')}catch(e){}$('#gmus').textContent=G.musicOn?'🎵 Nhạc: bật':'🔇 Nhạc: tắt';if(G.musicOn)startMusic(G.cur);else stopMusic()}}
function endScreen(g,lid,score,title,sub,good){stop();const b=saveBest(g.id,lid,score);if(good){sfx('win');C.confetti()}else sfx('lose');
 const st=C.app.querySelector('.gm-stage');st.innerHTML=`<div class="gm-end"><div style="max-width:190px;margin:auto">${C.owl(good?'grad':'sad')}</div><h2>${title}</h2><p>${sub}</p><div class="gm-score">${score} điểm</div><p>Kỷ lục của em: <b>${b.best}</b>${b.rec?' · 🚀 Kỷ lục mới!':''}</p><div class="row"><button class="btn sun" id="again">🔁 Chơi lại</button><button class="btn" id="other">🎮 Game khác</button></div></div>`;
 $('#again').onclick=()=>play(g,lid);$('#other').onclick=()=>C.go('game')}
function qPanel(q,colors){return `<div class="gm-q">${C.esc(q.q)}</div><div class="gm-opts">${q.o.map((o,k)=>`<div class="gm-opt" style="--oc:${colors[k]}"><b>${'ABCD'[k]}</b><span>${C.esc(o)}</span></div>`).join('')}</div>`}
const COL=['#3aa0ff','#ff6b8b','#2ecf9a','#ffb020'];

/* mỗi bài một game: mở khoá khi học xong bài */
const card=g=>{const u=G.unlocked(g);return`<button class="isl" style="background:${g.color};min-height:150px;${u?'':'filter:grayscale(.7);opacity:.75'}" data-g="${g.id}"><span class="big">${u?g.icon:'🔒'}</span><span class="n">${G.lessonName(g)}</span><h3>${g.name}</h3><p>${u?g.desc:'Làm trắc nghiệm '+G.lessonName(g)+' đúng 100% để mở khoá game này.'}</p><span class="st" style="font-size:16px">${u?'🏅 Kỷ lục: '+G.best(g.id):'🔒 Chưa mở khoá'}</span></button>`};
G.card=card;
G.open=function(rest){C=window.IC3;stop();
 const g=G.list.find(x=>x.id===rest);if(!g)return hub();
 if(!G.unlocked(g)){C.app.innerHTML=`<div class="gm-top"><button class="btn ghost" id="gback">← Game mini</button></div><section class="card hero"><div><span class="chip">🔒 ${G.lessonName(g)}</span><h1 style="margin-top:10px">${g.name}</h1><p>Em hãy học <b>${G.lessonName(g)}</b> rồi làm trắc nghiệm đúng <b>100%</b> để mở khoá game này nhé!</p><button class="btn sun" id="tolesson">📖 Học ${G.lessonName(g)}</button></div><div class="gm-hero" style="background:${g.color};filter:grayscale(.6)"><span>🔒</span></div></section>`;$('#gback').onclick=()=>C.go('game');$('#tolesson').onclick=()=>C.go(g.lesson);return}
 if(window.IC3_AUTOSTART){window.IC3_AUTOSTART=false;try{ac()}catch(e){}return play(g,g.lesson)}
 C.app.innerHTML=`<div class="gm-top"><button class="btn ghost" id="gback">← Game mini</button></div><section class="card hero"><div><span class="chip">${g.icon} ${G.lessonName(g)}</span><h1 style="margin-top:10px">${g.name}</h1><p>${g.desc}</p><button class="btn sun" id="gstart" style="font-size:24px;min-height:60px">▶ Bắt đầu chơi</button><p>🏅 Kỷ lục của em: <b>${G.best(g.id)}</b></p></div><div class="gm-hero" style="background:${g.color}"><span>${g.icon}</span></div></section>`;
 $('#gback').onclick=()=>C.go('game');$('#gstart').onclick=()=>{try{ac()}catch(e){}play(g,g.lesson)}};
function hub(){C.app.innerHTML=`<div class="gm-top"><button class="btn ghost" id="gback">← Trang chủ</button></div><section class="sec" style="margin-top:0"><h2>🎮 Game mini vừa học vừa chơi</h2><div class="grid">${G.list.map(card).join('')}</div></section>`;
 $('#gback').onclick=()=>C.go('');C.app.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>C.go('game-'+b.dataset.g))}
function play(g,lid){stop();({'xep-hinh':puzzle,'dua-xe':race,'ban-bong':balloons,'vong-quay':wheel,'chuong-vang':tower})[g.type||g.id](g,lid);scrollTo(0,0)}

/* ================= 1. XẾP HÌNH ================= */
function puzzle(g,lid){G.cur='calm';startMusic('calm');const N=3,img=`slides/${PUZZLE_IMG[lid]}.webp`;const qs=bank(lid);let qi=0,placed=0,score=0,tray=[],sel=null,wrong=0;const order=C.shuffle([...Array(N*N).keys()]);let next=0;
 shell(g,lid,`<div class="pz-wrap"><div><div class="pz-board" id="pb">${[...Array(N*N).keys()].map(k=>`<div class="pz-slot" data-s="${k}"></div>`).join('')}</div><div class="pz-tray" id="pt"><span class="pz-hint">Mảnh ghép em nhận được sẽ hiện ở đây</span></div></div><div class="gm-side"><div class="hud"><span class="chip">🧩 <b id="pp">0</b>/${N*N}</span><span class="chip">⭐ <b id="ps">0</b></span></div><div id="pq"></div></div></div>`);
 const pos=k=>`background-image:url(${img});background-size:${N*100}% ${N*100}%;background-position:${(k%N)/(N-1)*100}% ${(k/N|0)/(N-1)*100}%`;
 const drawTray=()=>{const t=$('#pt');t.innerHTML=tray.length?tray.map(k=>`<button class="pz-piece ${sel===k?'sel':''}" data-k="${k}" style="${pos(k)}" aria-label="Mảnh ghép"></button>`).join(''):'<span class="pz-hint">Trả lời đúng để nhận mảnh ghép nhé!</span>';t.querySelectorAll('.pz-piece').forEach(b=>b.onclick=()=>{sel=+b.dataset.k;sfx('tick');drawTray()})};
 C.app.querySelectorAll('.pz-slot').forEach(s=>s.onclick=()=>{if(sel==null||s.classList.contains('done'))return;const k=+s.dataset.s;if(k===sel){s.classList.add('done');s.style.cssText=pos(k);tray=tray.filter(x=>x!==k);sel=null;placed++;score+=20;sfx('piece');$('#pp').textContent=placed;$('#ps').textContent=score;drawTray();if(placed===N*N)later(()=>endScreen(g,lid,score,'Bức tranh hoàn thành rồi! 🎉',`Em đã ghép đủ ${N*N} mảnh${wrong?`, trả lời sai ${wrong} lần`:''}.`,true),700)}else{s.classList.add('nope');sfx('bad');later(()=>s.classList.remove('nope'),400)}});
 const ask=()=>{if(next>=N*N){$('#pq').innerHTML='<div class="gm-q">Em đã nhận đủ mảnh ghép. Hãy ghép nốt bức tranh nhé! 👉</div>';return}const q=prep(qs[qi++%qs.length],4);
  $('#pq').innerHTML=`<div class="gm-q">${C.esc(q.q)}</div><div class="gm-opts">${q.o.map((o,k)=>`<button class="gm-opt" data-k="${k}" style="--oc:${COL[k]}"><b>${'ABCD'[k]}</b><span>${C.esc(o)}</span></button>`).join('')}</div>`;
  C.app.querySelectorAll('#pq .gm-opt').forEach(b=>b.onclick=()=>{const k=+b.dataset.k;C.app.querySelectorAll('#pq .gm-opt').forEach(x=>x.disabled=true);if(k===q.a){b.classList.add('ok');sfx('ok');score+=10;$('#ps').textContent=score;tray.push(order[next++]);drawTray();later(ask,650)}else{b.classList.add('bad');C.app.querySelector(`#pq .gm-opt[data-k="${q.a}"]`).classList.add('ok');sfx('bad');wrong++;later(ask,1500)}})};
 drawTray();ask()}

/* ================= 2. ĐUA XE ================= */
function race(g,lid){G.cur='race';const qs=bank(lid).map(q=>prep(q,3));const TOTAL=Math.min(10,qs.length);
 shell(g,lid,`<div class="hud"><span class="chip">🏁 Câu <b id="rq">1</b>/${TOTAL}</span><span class="chip">⭐ <b id="rs">0</b></span><span class="sp"></span><span class="chip">⬅️ ➡️ hoặc chạm nút để lái</span></div><div class="rc-track"><div class="rc-bar"><i id="me" style="left:0%">🏎️</i><i id="bot" style="left:0%">🤖</i><span>🏁</span></div></div><div id="rqp"></div><div class="rc-wrap"><canvas id="rc"></canvas><div class="rc-cd" id="cd"></div></div><div class="rc-ctl"><button class="btn ghost" id="lf" aria-label="Sang trái">⬅️</button><button class="btn ghost" id="rt" aria-label="Sang phải">➡️</button></div>`);
 const cv=$('#rc'),x=cv.getContext('2d');let W,H;const fit=()=>{const r=cv.getBoundingClientRect();const d=devicePixelRatio||1;W=r.width;H=r.height;cv.width=W*d;cv.height=H*d;x.setTransform(d,0,0,d,0,0)};fit();addEventListener('resize',fit);G._rs=fit;
 let lane=1,carX=.5,qn=0,score=0,speed=2,boost=0,me=0,bot=0,road=0,gates=null,shake=0,started=false,done=false,fx=[];
 const lanesX=k=>(k+.5)/3;
 const showQ=()=>{const q=qs[qn];$('#rqp').innerHTML=qPanel(q,COL);$('#rq').textContent=qn+1;gates={y:-120,q,hit:false}};
 const steer=d=>{lane=Math.max(0,Math.min(2,lane+d));sfx('tick')};
 keyH=e=>{if(e.key==='ArrowLeft'){steer(-1);e.preventDefault()}if(e.key==='ArrowRight'){steer(1);e.preventDefault()}};addEventListener('keydown',keyH);
 $('#lf').onclick=()=>steer(-1);$('#rt').onclick=()=>steer(1);
 let tx=null;cv.addEventListener('touchstart',e=>{tx=e.touches[0].clientX},{passive:true});cv.addEventListener('touchend',e=>{if(tx==null)return;const dx=e.changedTouches[0].clientX-tx;if(Math.abs(dx)>30)steer(dx>0?1:-1);else{const r=cv.getBoundingClientRect();steer((e.changedTouches[0].clientX-r.left)/r.width<lanesX(lane)?-1:1)}tx=null});
 cv.onclick=e=>{const r=cv.getBoundingClientRect();const p=(e.clientX-r.left)/r.width;lane=p<1/3?0:p<2/3?1:2;sfx('tick')};
 const car=(cx,cy,col,s=1)=>{x.save();x.translate(cx,cy);x.scale(s,s);x.fillStyle='#0003';x.beginPath();x.ellipse(0,30,26,8,0,0,7);x.fill();x.fillStyle=col;x.beginPath();x.roundRect(-20,-34,40,64,12);x.fill();x.fillStyle='#fff9';x.beginPath();x.roundRect(-14,-24,28,16,5);x.fill();x.fillStyle='#1d2a4d';[[-24,-24],[16,-24],[-24,12],[16,12]].forEach(([a,b])=>{x.beginPath();x.roundRect(a,b,8,16,3);x.fill()});x.fillStyle='#ffe066';x.fillRect(-15,-34,8,4);x.fillRect(7,-34,8,4);x.restore()};
 let last=performance.now();
 const loop=t=>{const dt=Math.min(.05,(t-last)/1000);last=t;if(!started||done){draw();raf=requestAnimationFrame(loop);return}
  const sp=speed+(boost>0?2.6:0);boost=Math.max(0,boost-dt);road=(road+sp*60*dt)%80;me+=sp*dt*1.15;bot+=2.75*dt*1.15;
  carX+=(lanesX(lane)-carX)*Math.min(1,dt*10);shake=Math.max(0,shake-dt);
  if(gates){gates.y+=sp*60*dt;const gy=H-90;if(!gates.hit&&gates.y>gy-40){gates.hit=true;const ok=lane===gates.q.a;if(ok){score+=10+(boost>0?5:0);boost=2.2;speed=Math.min(4,speed+.2);sfx('ok');later(()=>sfx('whoosh'),100);fx.push({t:1,txt:'+10 🚀'})}else{speed=Math.max(1.6,speed-.4);shake=.6;sfx('crash');fx.push({t:1,txt:'Ối! Đáp án đúng: '+'ABC'[gates.q.a]})}$('#rs').textContent=score;
    C.app.querySelectorAll('#rqp .gm-opt').forEach((o,k)=>o.classList.add(k===gates.q.a?'ok':(k===lane?'bad':'dim')));
    later(()=>{qn++;if(qn>=TOTAL){done=true;const win=me>=bot;later(()=>endScreen(g,lid,score+(win?50:0),win?'Em về nhất! 🏆':'Robot về trước mất rồi!',win?'Thưởng thêm 50 điểm vì thắng cuộc đua.':'Trả lời đúng nhiều hơn để tăng tốc nhé!',win),900)}else showQ()},1300)}
   if(gates.y>H+60&&gates.hit)gates=null}
  fx.forEach(f=>f.t-=dt*.8);fx=fx.filter(f=>f.t>0);
  const mx=Math.max(me,bot)+.001,pm=me/mx*88,pb=bot/mx*88;$('#me').style.left=pm+'%';$('#bot').style.left=pb+'%';
  draw();raf=requestAnimationFrame(loop)};
 const draw=()=>{x.clearRect(0,0,W,H);const sx=shake?(Math.random()-.5)*10:0;x.save();x.translate(sx,0);
  x.fillStyle='#5cc96b';x.fillRect(0,0,W,H);for(let i=-1;i<H/40+1;i++){x.fillStyle=i%2?'#52bb60':'#5cc96b';x.fillRect(0,i*40+(road/2%40),W,40)}
  const rl=W*.08,rw=W*.84;x.fillStyle='#4a4f63';x.fillRect(rl,0,rw,H);
  for(let i=-1;i<H/40+1;i++){x.fillStyle=i%2?'#ff4d4d':'#fff';x.fillRect(rl-10,i*40+road%40*2-40,10,40);x.fillRect(rl+rw,i*40+road%40*2-40,10,40)}
  x.fillStyle='#fff';for(let k=1;k<3;k++)for(let y=-80;y<H;y+=80){x.fillRect(rl+rw*k/3-3,y+road,6,40)}
  if(gates){['A','B','C'].forEach((L,k)=>{const gx=rl+rw*k/3+8,gw=rw/3-16;x.fillStyle=gates.hit?(k===gates.q.a?'#2ecf9a':'#ff6b8b88'):COL[k];x.beginPath();x.roundRect(gx,gates.y-24,gw,48,14);x.fill();x.fillStyle='#fff';x.font='800 28px "Baloo 2",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(L,gx+gw/2,gates.y+2)})}
  const bx=rl+rw*.5,by=Math.max(60,Math.min(H-60,H-90-(bot-me)*40));if(by>-40&&by<H+40)car(bx+rw/3*Math.sin(bot*.7),by,'#8a6cff',.85);
  car(rl+rw*carX,H-90,'#ff4d4d',1);if(boost>0){x.fillStyle='#ffc93c';x.beginPath();x.moveTo(rl+rw*carX-10,H-58);x.lineTo(rl+rw*carX,H-30+Math.random()*14);x.lineTo(rl+rw*carX+10,H-58);x.fill()}
  fx.forEach(f=>{x.globalAlpha=Math.max(0,f.t);x.fillStyle='#fff';x.strokeStyle='#1d2a4d';x.lineWidth=5;x.font='800 26px "Baloo 2",sans-serif';x.textAlign='center';x.strokeText(f.txt,W/2,H/2-(1-f.t)*60);x.fillText(f.txt,W/2,H/2-(1-f.t)*60);x.globalAlpha=1});
  x.restore()};
 raf=requestAnimationFrame(loop);
 let c=3;$('#cd').textContent=c;sfx('go');const cdi=every(()=>{c--;const cd=$('#cd');if(!cd)return clearInterval(cdi);cd.textContent=c>0?c:'XUẤT PHÁT!';if(c<=0){clearInterval(cdi);later(()=>{$('#cd')?.remove();started=true;startMusic('race');showQ()},500)}},500)}

/* ================= 3. BẮN BÓNG BAY ================= */
function balloons(g,lid){G.cur='happy';startMusic('happy');const qs=bank(lid).map(q=>prep(q,4));const TOTAL=Math.min(12,qs.length);let qn=0,score=0,lives=3,combo=0,lock=false;
 shell(g,lid,`<div class="hud"><span class="chip">🎯 Câu <b id="bq">1</b>/${TOTAL}</span><span class="chip">⭐ <b id="bs">0</b></span><span class="chip" id="bl">❤️❤️❤️</span><span class="chip" id="bc" hidden></span></div><div id="bqp"></div><div class="bb-sky" id="sky"><div class="bb-cloud" style="top:10%;left:-10%"></div><div class="bb-cloud" style="top:45%;left:40%;animation-delay:-12s"></div></div>`);
 const sky=$('#sky');
 const next=()=>{if(qn>=TOTAL||lives<=0){const good=lives>0;return later(()=>endScreen(g,lid,score,good?'Em là xạ thủ bóng bay! 🎯':'Hết lượt rồi!',`Em bắn trúng ${score/10|0} quả bóng đúng.`,good),500)}
  const q=qs[qn];lock=false;$('#bq').textContent=qn+1;$('#bqp').innerHTML=qPanel(q,COL);sky.querySelectorAll('.bb').forEach(b=>b.remove());
  const slots=C.shuffle([0,1,2,3]);q.o.forEach((o,k)=>{const b=document.createElement('button');b.className='bb';b.style.cssText=`--bc:${COL[k]};left:${8+slots[k]*22}%;animation-duration:${7+Math.random()*2}s;animation-delay:${-Math.random()*1.5}s`;b.innerHTML=`<span>${'ABCD'[k]}</span>`;b.setAttribute('aria-label','Bóng '+'ABCD'[k]);b.onclick=e=>hit(b,k,q,e);b.addEventListener('animationend',()=>{if(!lock){lock=true;miss(q)}});sky.appendChild(b)})};
 const burst=(el,col)=>{const r=el.getBoundingClientRect(),s=sky.getBoundingClientRect();for(let i=0;i<14;i++){const p=document.createElement('i');p.className='bb-p';const a=Math.random()*6.28,d=40+Math.random()*50;p.style.cssText=`left:${r.left-s.left+r.width/2}px;top:${r.top-s.top+r.height/2.5}px;background:${col};--dx:${Math.cos(a)*d}px;--dy:${Math.sin(a)*d}px`;sky.appendChild(p);later(()=>p.remove(),600)}};
 const mark=(q,k)=>C.app.querySelectorAll('#bqp .gm-opt').forEach((o,j)=>o.classList.add(j===q.a?'ok':j===k?'bad':'dim'));
 const hit=(b,k,q)=>{if(lock)return;if(k===q.a){lock=true;combo++;const add=10*(combo>=3?2:1);score+=add;sfx('pop');later(()=>sfx('ok'),80);burst(b,COL[k]);b.classList.add('popped');mark(q,k);$('#bs').textContent=score;const bc=$('#bc');bc.hidden=combo<2;bc.textContent='🔥 Combo x'+combo;sky.querySelectorAll('.bb:not(.popped)').forEach(x=>x.classList.add('fly'));qn++;later(next,1100)}else{sfx('pop');sfx('bad');burst(b,'#999');b.classList.add('popped','wrong');combo=0;$('#bc').hidden=true;lives--;$('#bl').textContent='❤️'.repeat(lives)+'🤍'.repeat(3-lives);if(lives<=0){lock=true;mark(q,k);qn++;later(next,1200)}}};
 const miss=q=>{sfx('bad');combo=0;lives--;$('#bl').textContent='❤️'.repeat(Math.max(0,lives))+'🤍'.repeat(3-Math.max(0,lives));mark(q,-1);qn++;later(next,1500)};
 next()}

/* ================= 4. VÒNG QUAY MAY MẮN ================= */
function wheel(g,lid){G.cur='happy';startMusic('happy');const pool=lid==='all'?[].concat(...Object.values(KEYWORDS)):KEYWORDS[lid];const words=C.shuffle(pool).slice(0,3);
 const SEG=[[100,'#3aa0ff'],[200,'#ff6b8b'],[300,'#2ecf9a'],['x2','#8a6cff'],[400,'#ffb020'],['Mất lượt','#5b6890'],[500,'#ff4d4d'],['Mở 1 chữ','#25b0a8']];
 let wi=0,score=0,lives=5,val=null,spinning=false,ang=0,used=new Set();
 shell(g,lid,`<div class="hud"><span class="chip">🔤 Từ <b id="wn">1</b>/3</span><span class="chip">⭐ <b id="ws">0</b></span><span class="chip" id="wl"></span></div><div class="wh-wrap"><div class="wh-left"><div class="wh-pin"></div><canvas id="wh" width="440" height="440"></canvas><button class="btn sun" id="spin">🎡 QUAY!</button><div class="wh-val" id="wv">Bấm QUAY để bắt đầu</div></div><div class="wh-right"><div class="wh-hint" id="wht"></div><div class="wh-board" id="wb"></div><div class="wh-keys" id="wk"></div><form class="wh-solve" id="wf"><input class="inp" id="wi" placeholder="Đoán cả từ…" autocomplete="off"><button class="btn mint">Đoán</button></form></div></div>`);
 const cv=$('#wh'),x=cv.getContext('2d');const n=SEG.length;
 const drawW=()=>{x.clearRect(0,0,440,440);x.save();x.translate(220,220);x.rotate(ang);SEG.forEach(([v,c],k)=>{x.beginPath();x.moveTo(0,0);x.arc(0,0,206,k*6.2832/n,(k+1)*6.2832/n);x.fillStyle=c;x.fill();x.strokeStyle='#fff';x.lineWidth=4;x.stroke();x.save();x.rotate((k+.5)*6.2832/n);x.fillStyle='#fff';x.font=`800 ${typeof v==='number'?30:20}px "Baloo 2",sans-serif`;x.textAlign='right';x.textBaseline='middle';x.fillText(v,190,0);x.restore()});
  for(let k=0;k<n*2;k++){x.save();x.rotate(k*6.2832/(n*2));x.fillStyle='#ffe066';x.beginPath();x.arc(206,0,6,0,7);x.fill();x.restore()}x.restore();x.beginPath();x.arc(220,220,36,0,7);x.fillStyle='#fff';x.fill();x.lineWidth=6;x.strokeStyle='#ffc93c';x.stroke();x.font='30px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('⭐',220,222)};
 const W=()=>words[wi][0];
 const board=()=>{$('#wb').innerHTML=W().split(' ').map(w=>`<div class="wh-word">${[...w].map(ch=>`<span class="${used.has(ch)?'on':''}">${used.has(ch)?ch:''}</span>`).join('')}</div>`).join('');$('#wht').innerHTML='💡 Gợi ý: '+C.esc(words[wi][1]);$('#wl').textContent='❤️'.repeat(lives)+'🤍'.repeat(5-lives);$('#ws').textContent=score;$('#wn').textContent=wi+1;
  $('#wk').innerHTML=[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(ch=>`<button data-c="${ch}" ${used.has(ch)||val==null||spinning?'disabled':''}>${ch}</button>`).join('');C.app.querySelectorAll('#wk button').forEach(b=>b.onclick=()=>guess(b.dataset.c))};
 const solved=()=>[...W().replace(/ /g,'')].every(ch=>used.has(ch));
 const nextWord=bonus=>{score+=bonus;sfx('win');C.confetti();[...W()].forEach(c=>c!==' '&&used.add(c));val=null;board();$('#wv').innerHTML=`🎉 Đúng rồi: <b>${W()}</b> +${bonus}`;later(()=>{wi++;if(wi>=words.length)return endScreen(g,lid,score,'Em là vua từ khoá! 👑',`Em đã giải được cả 3 từ khoá.`,true);used=new Set();board();$('#wv').textContent='Từ mới! Bấm QUAY nhé'},2200)};
 const guess=ch=>{if(val==null||spinning||used.has(ch))return;used.add(ch);const cnt=[...W()].filter(c=>c===ch).length;if(cnt){const add=val*cnt;score+=add;sfx('coin');$('#wv').innerHTML=`Có <b>${cnt}</b> chữ ${ch}! +${add}`}else{lives--;sfx('bad');$('#wv').innerHTML=`Không có chữ ${ch} 😢`}val=null;board();if(lives<=0)return later(()=>endScreen(g,lid,score,'Hết lượt rồi!',`Từ khoá là: ${W()}`,false),900);if(solved())nextWord(200)};
 $('#wf').onsubmit=e=>{e.preventDefault();const v=$('#wi').value.trim().toUpperCase().replace(/\s+/g,' ');if(!v)return;$('#wi').value='';if(v===W()){const left=[...new Set(W().replace(/ /g,''))].filter(c=>!used.has(c)).length;nextWord(300+left*100)}else{lives--;sfx('bad');$('#wv').textContent='Chưa đúng, thử lại nhé!';board();if(lives<=0)later(()=>endScreen(g,lid,score,'Hết lượt rồi!',`Từ khoá là: ${W()}`,false),900)}};
 $('#spin').onclick=()=>{if(spinning)return;if(val!=null){$('#wv').textContent='Hãy chọn một chữ cái trước nhé!';return}spinning=true;board();const start=ang,tot=6.2832*(4+Math.random()*3)+Math.random()*6.2832,T=3200,t0=performance.now();let lastSeg=-1;
  const step=t=>{const p=Math.min(1,(t-t0)/T),e=1-(1-p)**3;ang=start+tot*e;drawW();const seg=Math.floor(((((-Math.PI/2-ang)%6.2832)+6.2832)%6.2832)/(6.2832/n));if(seg!==lastSeg){lastSeg=seg;sfx('tick')}if(p<1){raf=requestAnimationFrame(step);return}spinning=false;const [v]=SEG[seg];
   if(typeof v==='number'){val=v;$('#wv').innerHTML=`Được <b>${v}</b> điểm cho mỗi chữ. Chọn chữ cái nào!`;sfx('coin')}
   else if(v==='x2'){score*=2;score=Math.max(score,100);$('#wv').innerHTML='🎉 <b>Nhân đôi</b> điểm! Quay tiếp nhé';sfx('win')}
   else if(v==='Mất lượt'){lives--;$('#wv').innerHTML='😮 <b>Mất lượt</b>! Mất 1 trái tim';sfx('bad');if(lives<=0){board();return later(()=>endScreen(g,lid,score,'Hết lượt rồi!',`Từ khoá là: ${W()}`,false),900)}}
   else{const hid=[...new Set(W().replace(/ /g,''))].filter(c=>!used.has(c));const c=hid[Math.random()*hid.length|0];used.add(c);$('#wv').innerHTML=`🎁 Mở giúp em chữ <b>${c}</b>`;sfx('piece');board();if(solved())return nextWord(200)}
   board()};raf=requestAnimationFrame(step)};
 drawW();board()}

/* ================= 5. LEO THÁP CHUÔNG VÀNG ================= */
function tower(g,lid){G.cur='tense';startMusic('tense');const qs=bank(lid).map(q=>prep(q,4));const TOTAL=Math.min(10,qs.length);let qn=0,score=0,half=true,left=20,tm=null,lock=false;
 shell(g,lid,`<div class="tw-wrap"><div class="tw-tower" id="tt">${[...Array(TOTAL)].map((_,k)=>`<div class="tw-step" data-k="${TOTAL-1-k}">${TOTAL-k}</div>`).join('')}<div class="tw-bell" id="tb">🔔</div></div><div class="gm-side"><div class="hud"><span class="chip">🪜 Bậc <b id="tq">1</b>/${TOTAL}</span><span class="chip">⭐ <b id="ts">0</b></span><button class="chip" id="th">🪄 Bỏ 2 đáp án sai</button></div><div class="tw-time"><i id="tbar"></i></div><div id="tqp"></div></div></div>`);
 const climb=()=>{C.app.querySelectorAll('.tw-step').forEach(s=>{const k=+s.dataset.k;s.classList.toggle('done',k<qn);s.classList.toggle('cur',k===qn)})};
 const ask=()=>{if(qn>=TOTAL)return ring();const q=qs[qn];lock=false;left=20;climb();$('#tq').textContent=qn+1;
  $('#tqp').innerHTML=`<div class="gm-q">${C.esc(q.q)}</div><div class="gm-opts">${q.o.map((o,k)=>`<button class="gm-opt" data-k="${k}" style="--oc:${COL[k]}"><b>${'ABCD'[k]}</b><span>${C.esc(o)}</span></button>`).join('')}</div>`;
  C.app.querySelectorAll('#tqp .gm-opt').forEach(b=>b.onclick=()=>pick(+b.dataset.k,q));
  clearInterval(tm);tm=every(()=>{if(lock)return;left-=.1;const bar=$('#tbar');if(bar){bar.style.width=left/20*100+'%';bar.classList.toggle('low',left<6)}if(left<6&&Math.abs(left-Math.round(left))<.05)sfx('tick');if(left<=0){lock=true;out(q,-1,'Hết giờ mất rồi!')}},100);
  $('#th').disabled=!half;$('#th').onclick=()=>{if(!half||lock)return;half=false;$('#th').disabled=true;sfx('piece');C.shuffle([0,1,2,3].filter(k=>k!==q.a&&k<q.o.length)).slice(0,2).forEach(k=>{const b=C.app.querySelector(`#tqp .gm-opt[data-k="${k}"]`);b.disabled=true;b.classList.add('dim')})}};
 const pick=(k,q)=>{if(lock)return;lock=true;const bs=C.app.querySelectorAll('#tqp .gm-opt');bs.forEach(b=>b.disabled=true);if(k===q.a){bs[k].classList.add('ok');score+=10+Math.round(left);$('#ts').textContent=score;sfx('ok');qn++;climb();later(ask,1000)}else out(q,k,'Chưa đúng rồi!')};
 const out=(q,k,msg)=>{const bs=C.app.querySelectorAll('#tqp .gm-opt');bs.forEach((b,j)=>b.classList.add(j===q.a?'ok':j===k?'bad':'dim'));sfx('bad');later(()=>endScreen(g,lid,score,msg+' Em dừng ở bậc '+qn,`Đáp án đúng là ${'ABCD'[q.a]}. Cố gắng leo cao hơn lần sau nhé!`,qn>=TOTAL/2),1600)};
 const ring=()=>{clearInterval(tm);stopMusic();const b=$('#tb');b.classList.add('ring');sfx('bell');C.confetti();later(()=>endScreen(g,lid,score+100,'Em đã rung chuông vàng! 🔔✨',`Leo hết ${TOTAL} bậc, thưởng thêm 100 điểm.`,true),2600)};
 ask()}
})();
