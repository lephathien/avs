/* Game mini vừa học vừa chơi: dùng chung kho câu hỏi của các bài học */
(function(){
const G={};window.GAMES=G;
const GQ=6,LIV=5;           // mỗi game ~6 câu, 5 trái tim: chơi nhiều hơn học, sai chỉ mất chút xíu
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
function bankOf(L){const out=[];L.quiz.forEach(q=>{
  if(q.t==='one'&&!q.img)out.push({q:q.q,o:q.o.slice(),a:q.a});
  if(q.t==='multi'){const good=q.a[Math.random()*q.a.length|0];const wr=q.o.map((_,k)=>k).filter(k=>!q.a.includes(k));const ks=C.shuffle([good,...wr]).slice(0,4);if(!ks.includes(good))ks[0]=good;out.push({q:q.q.replace(/\s*\(chọn \d\)/i,''),o:ks.map(k=>q.o[k]),a:ks.indexOf(good)})}
  if(q.t==='match')q.p.forEach((p,k)=>{const others=C.shuffle(q.p.map((_,j)=>j).filter(j=>j!==k)).slice(0,2);const ks=C.shuffle([k,...others]);out.push({q:`"${strip(p[0])}" là gì?`,o:ks.map(j=>q.p[j][1]),a:ks.indexOf(k)})});
 });return out}
// câu ngắn, dễ đọc cho học sinh lớp 5
const easy=q=>q.q.length<=80&&q.o.every(o=>String(o).length<=46);
// kho câu hỏi game: nửa câu của bài hiện tại, nửa câu ôn các bài đã học trước đó
function bank(lid){const L=C.LESSONS.find(l=>l.id===lid);
 if(lid==='all'||!L)return C.shuffle([].concat(...C.LESSONS.map(bankOf)).filter(easy));
 const cur=bankOf(L);let A=C.shuffle(cur.filter(easy));if(A.length<4)A=A.concat(C.shuffle(cur.filter(q=>!easy(q))));
 const B=C.shuffle([].concat(...C.LESSONS.filter(l=>l.o<L.o).map(bankOf)).filter(easy));
 const out=[];while(A.length||B.length){if(A.length)out.push(A.shift());if(B.length)out.push(B.shift());if(out.length>=40)break}
 return out}
// trộn đáp án, giữ đáp án đúng, cắt còn n lựa chọn
function prep(q,n){let ks=q.o.map((_,k)=>k);const wr=C.shuffle(ks.filter(k=>k!==q.a)).slice(0,n-1);ks=C.shuffle([q.a,...wr]);return{q:q.q,o:ks.map(k=>q.o[k]),a:ks.indexOf(q.a)}}

const KEYWORDS={
 b14:[['BROWSER','Chương trình giúp em truy cập các trang Web (Trình duyệt Web)'],['URL','Địa chỉ duy nhất của mỗi trang Web'],['ADDRESS BAR','Nơi nhập địa chỉ trang Web, ở phần đầu cửa sổ trình duyệt'],['SEARCH BOX','Khung để gõ từ khoá tìm kiếm'],['SAFARI','Trình duyệt Web của Apple'],['FIREFOX','Trình duyệt Web của Mozilla'],['CHROME','Trình duyệt Web của Google'],['EDGE','Trình duyệt Web của Microsoft'],['TITLE','Tiêu đề trang Web, mô tả ngắn gọn nội dung trang'],['ENTER','Phím em nhấn sau khi gõ URL']],
 b15:[['TAB','Thẻ trình duyệt, giúp mở nhiều trang Web cùng lúc'],['NEW TAB','Ctrl + T dùng để mở cái này'],['CLOSE','Ctrl + W dùng để làm việc này với thẻ (tiếng Anh)'],['WINDOW','Cửa sổ trình duyệt (tiếng Anh)'],['BROWSER','Trình duyệt Web (tiếng Anh)']],
 b17:[['TEXT','Văn bản, thông tin làm từ chữ viết và kí tự (tiếng Anh)'],['IMAGE','Hình ảnh, những gì ta thấy bằng mắt (tiếng Anh)'],['FONT','Phông chữ (tiếng Anh)'],['FORMAT','Định dạng, làm đẹp tài liệu (tiếng Anh)'],['DOCUMENT','Tài liệu (tiếng Anh)'],['PRESENTATION','Bản trình chiếu (tiếng Anh)'],['SLIDE','Một trang chiếu trong bản trình chiếu'],['FILE','Tập tin, tài liệu tạo ra từ chương trình máy tính'],['POWERPOINT','Phần mềm tạo bản trình chiếu của Microsoft']],
 b16:[['HISTORY','Lịch sử duyệt Web, mở bằng Ctrl + H'],['BOOKMARKS','Tên của tính năng đánh dấu trang trong Google Chrome'],['FAVORITES','Tên của tính năng đánh dấu trang trong Microsoft Edge'],['DONE','Nút em chọn để hoàn thành đánh dấu trang'],['FOLDER','Thư mục để cất trang đã đánh dấu (tiếng Anh)'],['BOOKMARK BAR','Thanh chứa các trang Web đã được đánh dấu']]};
/* Từ khoá tiếng Anh ngắn gọn cho từng bài: [TỪ, nghĩa tiếng Việt ngắn] (vòng quay + lật thẻ) */
const KW={
 b01:[['MOUSE','Chuột'],['KEYBOARD','Bàn phím'],['MONITOR','Màn hình'],['PRINTER','Máy in'],['SPEAKER','Loa'],['WEBCAM','Máy quay'],['USB','Cổng USB'],['HEADSET','Tai nghe có micro']],
 b03:[['SOFTWARE','Phần mềm'],['WINDOWS','HĐH của Microsoft'],['LINUX','HĐH mã nguồn mở'],['ANDROID','HĐH điện thoại'],['APP','Ứng dụng'],['WORD','Phần mềm soạn thảo']],
 b05:[['FILE','Tập tin'],['FOLDER','Thư mục'],['PDF','Đuôi tài liệu PDF'],['ZIP','Tập tin nén'],['RENAME','Đổi tên'],['DELETE','Xoá']],
 b07:[['PHONE','Điện thoại'],['TABLET','Máy tính bảng'],['LAPTOP','Máy tính xách tay'],['CHARGER','Bộ sạc'],['BATTERY','Pin'],['ZOOM','Phóng to']],
 b08:[['INTERNET','Mạng toàn cầu'],['WIFI','Mạng không dây'],['ROUTER','Bộ phát Wifi'],['NETWORK','Mạng'],['CABLE','Dây cáp'],['DATA','Dữ liệu']],
 b09:[['MEDIA','Truyền thông'],['SAFE','An toàn'],['FRIEND','Bạn bè'],['KIND','Tử tế'],['HELP','Giúp đỡ'],['REPORT','Báo cáo']],
 b10:[['PASSWORD','Mật khẩu'],['SECRET','Bí mật'],['STRONG','Mạnh'],['WEAK','Yếu'],['NAME','Tên'],['ADDRESS','Địa chỉ']],
 b11:[['SECURITY','Bảo mật'],['VIRUS','Phần mềm độc hại'],['LOCK','Khoá'],['CLEAN','Vệ sinh'],['BAG','Túi, balo'],['SHUT DOWN','Tắt máy']],
 b12:[['HEALTH','Sức khoẻ'],['POSTURE','Tư thế'],['BREAK','Nghỉ giải lao'],['SCREEN TIME','Thời gian dùng màn hình'],['CHAIR','Cái ghế'],['EYES','Đôi mắt']],
 b13:[['WEBSITE','Trang Web'],['WEBPAGE','Một trang thông tin'],['SEARCH','Tìm kiếm'],['GOOGLE','Công cụ tìm kiếm'],['RESEARCH','Nghiên cứu'],['ONLINE','Trực tuyến']],
 b14:[['BROWSER','Trình duyệt'],['URL','Địa chỉ trang Web'],['CHROME','Trình duyệt của Google'],['SAFARI','Trình duyệt của Apple'],['EDGE','Trình duyệt của Microsoft'],['TITLE','Tiêu đề']],
 b15:[['TAB','Thẻ trình duyệt'],['NEW TAB','Thẻ mới'],['CLOSE','Đóng'],['WINDOW','Cửa sổ'],['OPEN','Mở']],
 b16:[['HISTORY','Lịch sử'],['BOOKMARK','Đánh dấu trang'],['FAVORITES','Mục yêu thích'],['DONE','Xong'],['STAR','Ngôi sao']],
 b17:[['TEXT','Văn bản'],['IMAGE','Hình ảnh'],['FONT','Phông chữ'],['DOCUMENT','Tài liệu'],['SLIDE','Trang chiếu'],['FORMAT','Định dạng']],
 b18:[['SAVE','Lưu'],['OPEN','Mở'],['NEW','Tạo mới'],['TEMPLATE','Mẫu có sẵn'],['BLANK','Trang trắng'],['PRINT','In']],
 b19:[['FILE','Thẻ File'],['TITLE','Thanh tiêu đề'],['RIBBON','Thanh lệnh'],['SCREENTIP','Mẹo màn hình'],['BACKSTAGE','Hậu trường'],['TOOLBAR','Thanh công cụ'],['UNDO','Hoàn tác'],['ZOOM','Phóng to']],
 b20:[['TAB','Thẻ'],['GROUP','Nhóm lệnh'],['ICON','Biểu tượng'],['HOME','Thẻ Trang chủ'],['INSERT','Thẻ Chèn'],['MORE','Thêm']],
 b21:[['ENTER','Xuống dòng'],['DELETE','Xoá bên phải'],['BACKSPACE','Xoá bên trái'],['SHIFT','Phím viết hoa'],['FIND','Tìm kiếm'],['CURSOR','Con trỏ']],
 b22:[['POWERPOINT','Phần mềm trình chiếu'],['SLIDE','Trang chiếu'],['PROJECTOR','Máy chiếu'],['SCREEN','Màn chiếu'],['TEMPLATE','Mẫu'],['PLACEHOLDER','Khung nhập']],
 b23:[['SAVE','Lưu'],['CLOSE','Đóng'],['RECENT','Gần đây'],['BROWSE','Duyệt tìm'],['BLANK','Bài trống'],['EXIT','Thoát']],
 b24:[['TITLE','Tiêu đề'],['AGENDA','Mục lục'],['SUMMARY','Tóm tắt'],['CONTENT','Nội dung'],['FONT SIZE','Cỡ chữ']],
 b25:[['NEW SLIDE','Slide mới'],['DELETE','Xoá'],['SORTER','Sắp xếp'],['MOVE','Di chuyển'],['SELECT','Chọn']],
 b26:[['PICTURE','Hình ảnh'],['INSERT','Chèn'],['IMAGES','Nhóm hình ảnh'],['FONT','Phông chữ'],['COLOR','Màu sắc']],
 b27:[['DOCUMENT','Tài liệu'],['CAPS LOCK','Phím chữ in hoa'],['ESC','Phím huỷ'],['TAB','Phím lùi vào'],['ENTER','Phím xuống dòng'],['ESSAY','Bài luận']]};
const lsUpTo=lid=>{const L=C.LESSONS.find(l=>l.id===lid);return lid==='all'||!L?C.LESSONS:C.LESSONS.filter(l=>l.o<=L.o)};
// từ khoá: ưu tiên bài hiện tại, thêm từ các bài trước
function kwPool(lid,n){const cur=C.shuffle((KW[lid]||[]).slice());const old=C.shuffle([].concat(...lsUpTo(lid).filter(l=>l.id!==lid).map(l=>KW[l.id]||[])));const seen=new Set(),out=[];
 const take=a=>{for(const w of a){if(out.length>=n)break;if(!seen.has(w[0])){seen.add(w[0]);out.push(w)}}};
 const half=Math.ceil(n/2);take(cur.slice(0,old.length?half:n));take(old);take(cur);return C.shuffle(out)}

const PUZZLE_IMG={b14:'s14',b15:'s20',b16:'s29',all:'s12'};

/* ================= KHUNG CHUNG ================= */
const GAMELIST=[
 {id:'dua-xe',name:'Đua xe tri thức',icon:'🏎️',color:'linear-gradient(135deg,#ff4d4d,#ff9f43)',desc:'Lái xe né chướng ngại, ăn xu. Qua 6 cửa ải câu hỏi để về đích!'},
 {id:'chuong-vang',name:'Leo tháp chuông vàng',icon:'🔔',color:'linear-gradient(135deg,#ffc93c,#ff9f43)',desc:'Trả lời đúng liên tiếp để leo lên đỉnh tháp và rung chuông vàng!'},
 {id:'vong-quay',name:'Vòng quay từ khoá',icon:'🎡',color:'linear-gradient(135deg,#2ecf9a,#3aa0ff)',desc:'Quay vòng quay, đoán từng chữ cái của từ khoá tin học.'},
 {id:'ban-bong',name:'Bắn bóng bay',icon:'🎈',color:'linear-gradient(135deg,#8a6cff,#ff6bd5)',desc:'Bắn bóng bay, tránh bóng bom, vượt 6 cửa ải câu hỏi!'},
 {id:'khung-long',name:'Khủng long chạy',icon:'🦖',color:'linear-gradient(135deg,#2ecf9a,#7bd35a)',desc:'Nhảy qua xương rồng, ăn xu, vượt 6 cửa ải câu hỏi!'},
 {id:'cau-ca',name:'Câu cá tri thức',icon:'🎣',color:'linear-gradient(135deg,#25b0e8,#3a6cff)',desc:'Câu thật nhiều cá, tránh cá mập, vượt 6 cửa ải câu hỏi!'},
 {id:'phi-thuyen',name:'Phi thuyền bắn thiên thạch',icon:'🚀',color:'linear-gradient(135deg,#3b2d8f,#8a6cff)',desc:'Bắn thiên thạch, nhặt sao, vượt 6 cửa ải câu hỏi!'},
 {id:'ran',name:'Rắn săn mồi',icon:'🐍',color:'linear-gradient(135deg,#7bd35a,#25b0a8)',desc:'Rắn ăn táo thật dài, vượt 6 cửa ải câu hỏi!'},
 {id:'chuot-chui',name:'Đập chuột chũi',icon:'🔨',color:'linear-gradient(135deg,#ff9f43,#c0753a)',desc:'Đập chuột thật nhanh, tránh bom, vượt 6 cửa ải câu hỏi!'},
 {id:'lat-the',name:'Lật thẻ trí nhớ',icon:'🃏',color:'linear-gradient(135deg,#ff6b8b,#ffb020)',desc:'Lật thẻ tìm cặp từ tiếng Anh và nghĩa tiếng Việt. Ai nhớ giỏi nhất?'},
 {id:'to-mau',name:'Tô màu vui nhộn',icon:'🖍️',color:'linear-gradient(135deg,#3ccf91,#ffd43b)',desc:'Trả lời đúng để mở hộp màu mới, tô thật đẹp bức tranh!'},
 {id:'ve-tranh',name:'Hoạ sĩ nhí',icon:'🎨',color:'linear-gradient(135deg,#8a6cff,#3aa0ff)',desc:'Vẽ tranh theo đề bài, trả lời đúng để mở thêm màu và hình dán!'},
 {id:'nong-trai',name:'Nông trại vui vẻ',icon:'🌾',color:'linear-gradient(135deg,#7bd35a,#ffb020)',desc:'Gieo hạt, tưới cây, nuôi gà bò, bán nông sản. Chơi lâu dài, lần sau vào chơi tiếp!'},
 {id:'co-vua',name:'Cờ vua',icon:'♟️',color:'linear-gradient(135deg,#5b6b8a,#1d2a4d)',desc:'Đấu cờ với máy hoặc với bạn. Trả lời đúng để có gợi ý nước đi!'},
 {id:'noi-hinh',name:'Nối hình (kiểu Pikachu)',icon:'🐼',color:'linear-gradient(135deg,#ff9f43,#ffd43b)',desc:'Nối 2 hình giống nhau, đường đi không quá 2 lần rẽ. Qua 3 màn!'},
 {id:'xep-hinh',hidden:true,name:'Xếp hình bí ẩn',icon:'🧩',color:'linear-gradient(135deg,#ff9f43,#ff6b8b)',desc:'Trả lời đúng để nhận mảnh ghép, ghép lại thành bức tranh trong bài học.'}];
G.list=GAMELIST.filter(g=>!g.hidden);   // bỏ hidden:true để mở lại game
const UNLOCK_ALL=false;  // true = mở khoá tất cả game để xem thử
const done=lid=>{if(UNLOCK_ALL)return true;const p=C.prog();const ok=id=>{const r=p.lessons[id]||{};const L=C.LESSONS.find(l=>l.id===id);return !!(r.pass||(L&&L.gameAfterLesson&&(r.learned||(id==='b19'&&(p.v19||[]).includes('final')))))};/* bài có gameAfterLesson: học xong là mở game *//* trắc nghiệm trên 8 điểm (thang 10) mới mở game; đạt một lần là giữ */return lid==='all'?C.LESSONS.every(l=>ok(l.id)):ok(lid)};
G.unlockedLesson=lid=>{C=C||window.IC3;return done(lid)};
function stop(){document.querySelectorAll('body>.fm-qbox').forEach(e=>e.remove());if(G._rs){removeEventListener('resize',G._rs);G._rs=null}if(G._ku){removeEventListener('keyup',G._ku);G._ku=null}timers.forEach(t=>{clearInterval(t);clearTimeout(t)});timers=[];if(raf)cancelAnimationFrame(raf);raf=null;if(keyH)removeEventListener('keydown',keyH);keyH=null;stopMusic()}
G.stop=stop;
const later=(f,ms)=>{const t=setTimeout(f,ms);timers.push(t);return t};
const every=(f,ms)=>{const t=setInterval(f,ms);timers.push(t);return t};
function saveBest(gid,lid,score){const p=C.prog();p.games=p.games||{};const k=gid+':'+lid;const old=p.games[k]||0;if(score>old)p.games[k]=score;C.saveProg(p);return{best:Math.max(old,score),rec:score>old&&old>0}}
const bestOf=(gid,lid)=>((C.prog().games||{})[gid+':'+lid])||0;

function shell(g,lid,inner){const L=C.LESSONS.find(l=>l.id===lid);
 C.app.innerHTML=`<div class="gm-top"><button class="btn ghost" id="gback">← Danh sách game</button><span class="chip">${g.icon} ${g.name}</span><span class="chip">📚 ${L?L.n:''}</span><span class="sp"></span><button class="chip" id="gmus">${G.musicOn?'🎵 Nhạc: bật':'🔇 Nhạc: tắt'}</button></div><div class="gm-stage" style="--gc:${g.color}">${inner}</div>`;
 $('#gback').onclick=()=>{stop();C.go('game-'+lid)};
 $('#gmus').onclick=()=>{G.musicOn=!G.musicOn;try{localStorage.setItem('ic3nhi_music',G.musicOn?'1':'0')}catch(e){}$('#gmus').textContent=G.musicOn?'🎵 Nhạc: bật':'🔇 Nhạc: tắt';if(G.musicOn)startMusic(G.cur);else stopMusic()}}
function endScreen(g,lid,score,title,sub,good,flag){stop();const b=saveBest(g.id,lid,score);const rw=reward(score,flag);if(good){sfx('win');C.confetti()}else sfx('lose');
 const st=C.app.querySelector('.gm-stage');if(!st)return;st.innerHTML=`<div class="gm-end"><div style="max-width:190px;margin:auto">${C.owl(good?'grad':'sad')}</div><h2>${title}</h2><p>${sub}</p><div class="gm-score">${score} điểm</div><p>Kỷ lục của em: <b>${b.best}</b>${b.rec?' · 🚀 Kỷ lục mới!':''}</p><p class="gm-coin">+${rw.coins} 🪙 xu · Em đang có <b>${rw.total}</b> xu</p>${rw.nb.map(x=>`<div class="gm-badge">${x.icon} Huy hiệu mới: <b>${x.name}</b></div>`).join('')}<div class="row"><button class="btn sun" id="again">🔁 Chơi lại</button><button class="btn" id="other">🎮 Chọn game khác</button><button class="btn ghost" id="toshop">🛍️ Cửa hàng</button></div></div>`;$('#toshop').onclick=()=>C.go('game-shop');if(rw.nb.length)later(()=>sfx('coin'),600);
 $('#again').onclick=()=>play(g,lid);$('#other').onclick=()=>C.go('game-'+lid)}
function qPanel(q,colors){return `<div class="gm-q">${C.esc(q.q)}</div><div class="gm-opts">${q.o.map((o,k)=>`<div class="gm-opt" style="--oc:${colors[k]}"><b>${'ABCD'[k]}</b><span>${C.esc(o)}</span></div>`).join('')}</div>`}
const COL=['#3aa0ff','#ff6b8b','#2ecf9a','#ffb020'];

/* danh sách game theo bài: mở khoá khi trắc nghiệm đúng 100% */
G.cards=(f)=>{C=C||window.IC3;return (C.vis?C.vis():C.LESSONS).filter(f||(()=>1)).map(L=>{const u=done(L.id);return`<button class="isl" style="background:${L.color};min-height:150px;${u?'':'filter:grayscale(.7);opacity:.75'}" data-gl="${L.id}"><span class="big">${u?'🎮':'🔒'}</span><span class="n">${L.n}</span><h3>Game: ${L.title}</h3><p>${u?G.list.length+' trò chơi đang chờ em!':(L.gameAfterLesson?'Học xong bài để mở khoá.':'Trắc nghiệm trên 8 điểm để mở khoá.')}</p><span class="st" style="font-size:16px">${u?'▶ Chọn game':'🔒 Chưa mở khoá'}</span></button>`}).join('')};
G.open=function(rest){C=window.IC3;stop();if(rest==='shop')return shopPage();if(rest&&rest!=='shop')G.last=rest;const L=C.LESSONS.find(l=>l.id===rest);if(!L)return hub();
 if(!done(L.id)){C.app.innerHTML=`<div class="gm-top"><button class="btn ghost" id="gback">← Trang chủ</button></div><section class="card hero"><div><span class="chip">🔒 ${L.n}</span><h1 style="margin-top:10px">Game: ${L.title}</h1><p>Em hãy học <b>${L.n}</b> ${L.gameAfterLesson?'đến hết bài':'rồi làm trắc nghiệm được <b>trên 8 điểm</b>'} để mở khoá ${G.list.length} trò chơi nhé!</p><button class="btn sun" id="tolesson">📖 Học ${L.n}</button></div><div class="gm-hero" style="background:${L.color};filter:grayscale(.6)"><span>🔒</span></div></section>`;$('#gback').onclick=()=>C.go(G.last?'game-'+G.last:'');$('#tolesson').onclick=()=>C.go(L.id);return}
 C.app.innerHTML=`<div class="gm-top"><button class="btn ghost" id="gback">← Trang chủ</button><span class="chip">${L.icon} ${L.n}</span></div><section class="sec" style="margin-top:0"><h2>🎮 Học qua game</h2><p class="gsub">Chúng ta ôn tập qua các game nhỏ vui nhộn 🎉 Chọn trò chơi em thích nhé!</p><div class="row" style="justify-content:flex-start">${G.shopBtn()}</div><p style="color:var(--mute);font-weight:700;margin-top:14px">Câu hỏi trong game lấy từ ${L.n}: ${C.esc(L.title)}</p><div class="grid">${G.list.map(g=>`<button class="isl" style="background:${g.color};min-height:170px" data-g="${g.id}"><span class="big">${g.icon}</span><span class="n">Học qua game</span><h3>${g.name}</h3><p>${g.desc}</p><span class="st" style="font-size:16px">🏅 Kỷ lục: ${bestOf(g.id,L.id)}</span></button>`).join('')}</div></section>`;
 $('#gshop').onclick=()=>C.go('game-shop');$('#gback').onclick=()=>C.go('');C.app.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{try{ac()}catch(e){}play(G.list.find(x=>x.id===b.dataset.g),L.id)})};
function hub(){C.app.innerHTML=`<div class="gm-top"><button class="btn ghost" id="gback">← Trang chủ</button></div><section class="sec" style="margin-top:0"><h2>🎮 Học qua game</h2><p class="gsub">Chúng ta ôn tập qua các game nhỏ vui nhộn 🎉</p><div class="row" style="justify-content:flex-start">${G.shopBtn()}</div><div class="grid">${G.cards()}</div></section>`;$('#gshop').onclick=()=>C.go('game-shop');
 $('#gback').onclick=()=>C.go('');C.app.querySelectorAll('[data-gl]').forEach(b=>b.onclick=()=>C.go('game-'+b.dataset.gl))}
function play(g,lid){stop();({'xep-hinh':puzzle,'dua-xe':race,'ban-bong':balloons,'vong-quay':wheel,'chuong-vang':tower,'khung-long':dino,'cau-ca':fishing,'phi-thuyen':space,'ran':snake,'chuot-chui':mole,'lat-the':memory,'to-mau':coloring,'ve-tranh':drawing,'nong-trai':farm,'co-vua':chess,'noi-hinh':pairs})[g.id](g,lid);scrollTo(0,0)}

/* tiện ích cho các game hành động */
function cvsSetup(){const cv=$('#cv'),x=cv.getContext('2d');const o={cv,x,W:0,H:0};const fit=()=>{const r=cv.getBoundingClientRect(),d=devicePixelRatio||1;o.W=r.width;o.H=r.height;cv.width=o.W*d;cv.height=o.H*d;x.setTransform(d,0,0,d,0,0)};fit();if(G._rs)removeEventListener('resize',G._rs);G._rs=fit;addEventListener('resize',fit);return o}
const hudH=T=>`<div class="hud"><span class="chip">❓ Câu <b id="hq">1</b>/${T}</span><span class="chip">⭐ <b id="hs">0</b></span><span class="chip" id="hl">${'❤️'.repeat(LIV)}</span></div><div id="qp"></div>`;
const setHud=(qn,T,score,lives)=>{const a=$('#hq'),b=$('#hs'),c=$('#hl');if(a)a.textContent=Math.min(qn+1,T);if(b)b.textContent=score;if(c)c.textContent='❤️'.repeat(Math.max(0,lives))+'🤍'.repeat(Math.max(0,LIV-lives))};
const markOpts=(q,k)=>C.app.querySelectorAll('#qp .gm-opt').forEach((o,j)=>o.classList.add(j===q.a?'ok':j===k?'bad':'dim'));
const fin=(g,lid,score,lives,T)=>endScreen(g,lid,score+(lives>0?lives*10:0),lives>0?'Hoàn thành rồi! 🎉':'Hết lượt mất rồi!',lives>0?`Em vượt qua ${T} câu hỏi, còn ${lives} trái tim (thưởng ${lives*10} điểm).`:'Cố gắng hơn lần sau nhé!',lives>0);
function countdown(cb){let c=3;const cd=$('#cd');if(!cd)return cb();cd.textContent=c;sfx('go');const t=every(()=>{c--;const e=$('#cd');if(!e)return clearInterval(t);e.textContent=c>0?c:'BẮT ĐẦU!';if(c<=0){clearInterval(t);later(()=>{$('#cd')?.remove();cb()},500)}},500)}
function txt(x,t,X,Y,size=26,col='#fff'){x.font=`800 ${size}px "Baloo 2",sans-serif`;x.textAlign='center';x.textBaseline='middle';x.lineWidth=5;x.strokeStyle='#1d2a4d';x.strokeText(t,X,Y);x.fillStyle=col;x.fillText(t,X,Y)}

/* ================= KHỦNG LONG CHẠY ================= */
/* ================= CÂU CÁ ================= */
/* ================= PHI THUYỀN ================= */
/* ================= RẮN SĂN MỒI ================= */
/* ================= ĐẬP CHUỘT CHŨI ================= */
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
/* ================= 3. BẮN BÓNG BAY ================= */
/* ================= 4. VÒNG QUAY MAY MẮN ================= */
function wheel(g,lid){G.cur='happy';startMusic('happy');const words=kwPool(lid,3).map(w=>[w[0],'Từ tiếng Anh của: '+w[1]]);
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
function tower(g,lid){G.cur='tense';startMusic('tense');const qs=bank(lid).map(q=>prep(q,4));const TOTAL=Math.min(GQ,qs.length);if(qs.length<TOTAL+3)qs.push(...bank('all').map(q=>prep(q,4)));let qn=0,score=0,half=true,left=20,tm=null,lock=false,idx=0,buoy=2;
 shell(g,lid,`<div class="tw-wrap"><div class="tw-tower" id="tt">${[...Array(TOTAL)].map((_,k)=>`<div class="tw-step" data-k="${TOTAL-1-k}">${TOTAL-k}</div>`).join('')}<div class="tw-bell" id="tb">🔔</div></div><div class="gm-side"><div class="hud"><span class="chip">🪜 Bậc <b id="tq">1</b>/${TOTAL}</span><span class="chip">⭐ <b id="ts">0</b></span><span class="chip" id="tbu">🛟 x2</span><button class="chip" id="th">🪄 Bỏ 2 đáp án sai</button></div><div class="tw-time"><i id="tbar"></i></div><div id="tqp"></div></div></div>`);
 const climb=()=>{C.app.querySelectorAll('.tw-step').forEach(s=>{const k=+s.dataset.k;s.classList.toggle('done',k<qn);s.classList.toggle('cur',k===qn)})};
 const ask=()=>{if(qn>=TOTAL)return ring();const q=qs[idx++%qs.length];lock=false;left=20;climb();$('#tq').textContent=qn+1;
  $('#tqp').innerHTML=`<div class="gm-q">${C.esc(q.q)}</div><div class="gm-opts">${q.o.map((o,k)=>`<button class="gm-opt" data-k="${k}" style="--oc:${COL[k]}"><b>${'ABCD'[k]}</b><span>${C.esc(o)}</span></button>`).join('')}</div>`;
  C.app.querySelectorAll('#tqp .gm-opt').forEach(b=>b.onclick=()=>pick(+b.dataset.k,q));
  clearInterval(tm);tm=every(()=>{if(lock)return;left-=.1;const bar=$('#tbar');if(bar){bar.style.width=left/20*100+'%';bar.classList.toggle('low',left<6)}if(left<6&&Math.abs(left-Math.round(left))<.05)sfx('tick');if(left<=0){lock=true;out(q,-1,'Hết giờ mất rồi!')}},100);
  $('#th').disabled=!half;$('#th').onclick=()=>{if(!half||lock)return;half=false;$('#th').disabled=true;sfx('piece');C.shuffle([0,1,2,3].filter(k=>k!==q.a&&k<q.o.length)).slice(0,2).forEach(k=>{const b=C.app.querySelector(`#tqp .gm-opt[data-k="${k}"]`);b.disabled=true;b.classList.add('dim')})}};
 const pick=(k,q)=>{if(lock)return;lock=true;const bs=C.app.querySelectorAll('#tqp .gm-opt');bs.forEach(b=>b.disabled=true);if(k===q.a){bs[k].classList.add('ok');score+=10+Math.round(left);$('#ts').textContent=score;sfx('ok');qn++;climb();later(ask,1000)}else out(q,k,'Chưa đúng rồi!')};
 const out=(q,k,msg)=>{const bs=C.app.querySelectorAll('#tqp .gm-opt');bs.forEach((b,j)=>b.classList.add(j===q.a?'ok':j===k?'bad':'dim'));sfx('bad');if(buoy>0){buoy--;$('#tbu').textContent='🛟 x'+buoy;return later(ask,1500)}later(()=>endScreen(g,lid,score,msg+' Em dừng ở bậc '+qn,`Đáp án đúng là ${'ABCD'[q.a]}. Cố gắng leo cao hơn lần sau nhé!`,qn>=TOTAL/2),1600)};
 const ring=()=>{clearInterval(tm);stopMusic();const b=$('#tb');b.classList.add('ring');sfx('bell');C.confetti();later(()=>endScreen(g,lid,score+100,'Em đã rung chuông vàng! 🔔✨',`Leo hết ${TOTAL} bậc, thưởng thêm 100 điểm.`,true,'bell'),2600)};
 ask()}

/* ================= KHUNG GAME "CỬA ẢI" =================
   Chơi thật khoảng 28 giây → gặp 1 cửa ải câu hỏi → chơi tiếp. 6 cửa ải ≈ 3–4 phút.
   Va chạm khi chơi mới mất tim; trả lời sai chỉ bị trừ 5 điểm, không mất tim. */
const PERIOD=28;
function arcade(g,lid,cfg){G.cur=cfg.music||'happy';
 const qs=bank(lid).map(q=>prep(q,cfg.nOpt||3));const N=Math.max(1,Math.min(GQ,qs.length));
 const st={score:0,hp:LIV,cp:0,t:0,paused:true,over:false,inv:0,fx:[]};
 shell(g,lid,`<div class="hud"><span class="chip">🚩 Cửa ải <b id="acp">0</b>/${N}</span><span class="chip">⭐ <b id="asc">0</b></span><span class="chip" id="ahp"></span></div>
 <div class="ar-prog" title="Sắp tới cửa ải"><i id="apr"></i><span>🚩</span></div>
 <div class="rc-wrap ar" id="arw">${cfg.html}<div class="rc-cd" id="cd"></div><div class="cp" id="cpq" hidden></div></div>${cfg.ctl||''}<p class="gm-tip">💡 ${cfg.tip}</p>`);
 const A={st,N};
 A.hud=()=>{const a=$('#acp'),b=$('#asc'),c=$('#ahp');if(a)a.textContent=st.cp;if(b)b.textContent=st.score;if(c)c.textContent='❤️'.repeat(Math.max(0,st.hp))+'🤍'.repeat(Math.max(0,LIV-st.hp))};
 A.pop=(s,c,X,Y)=>st.fx.push({t:1,s,c:c||'#ffe066',X,Y});
 A.add=(n,X,Y)=>{st.score+=n;A.hud();if(X!=null)A.pop('+'+n,'#ffe066',X,Y)};
 A.hurt=(X,Y)=>{if(st.inv>0||st.over)return false;st.hp--;st.inv=1.4;sfx('crash');A.pop('Ối! -1 ❤️','#ff6b8b',X,Y);A.hud();if(st.hp<=0)end(false);return true};
 const end=good=>{if(st.over)return;st.over=true;st.paused=true;stopMusic();later(()=>endScreen(g,lid,st.score+(good?st.hp*10:0),good?'Em vượt qua hết cửa ải! 🎉':'Hết tim mất rồi!',good?`Qua ${N} cửa ải, còn ${st.hp} tim (thưởng ${st.hp*10} điểm).`:`Em đã qua ${st.cp}/${N} cửa ải. Chơi lại để đi xa hơn nhé!`,good),700)};
 const ask=()=>{st.paused=true;stopMusic();sfx('bell');const q=qs[st.cp];const box=$('#cpq');if(!box)return;
  box.innerHTML=`<div class="cp-in"><div class="cp-h">🚩 Cửa ải ${st.cp+1}/${N}</div><div class="cp-q">${C.esc(q.q)}</div><div class="cp-o">${q.o.map((o,k)=>`<button data-k="${k}" style="--oc:${COL[k]}"><b>${'ABCD'[k]}</b>${C.esc(o)}</button>`).join('')}</div></div>`;box.hidden=false;box.scrollIntoView({behavior:'smooth',block:'center'});
  box.querySelectorAll('button').forEach(b=>b.onclick=()=>{const k=+b.dataset.k;box.querySelectorAll('button').forEach((x,j)=>{x.disabled=true;x.classList.add(j===q.a?'ok':j===k?'bad':'dim')});
   const ok=k===q.a;if(ok){st.score+=20;sfx('ok');C.confetti();cfg.onRight&&cfg.onRight(A)}else{st.score=Math.max(0,st.score-5);sfx('bad')}
   st.cp++;A.hud();box.querySelector('.cp-in').insertAdjacentHTML('beforeend',`<div class="cp-r ${ok?'ok':''}">${ok?'Đúng rồi! +20 ⭐'+(cfg.rightMsg?' · '+cfg.rightMsg:''):'Chưa đúng, -5 điểm thôi. Chơi tiếp nào!'}</div>`);
   later(()=>{box.hidden=true;if(st.cp>=N)return end(true);st.t=0;st.inv=Math.max(st.inv,1);st.paused=false;startMusic(G.cur)},ok?1300:2000)})};
 A.start=()=>{let last=performance.now();later(()=>{const w=$('#arw');if(w)w.scrollIntoView({behavior:'smooth',block:'center'})},80);
  const loop=t=>{const dt=Math.min(.05,(t-last)/1000);last=t;
   if(!st.paused&&!st.over){st.t+=dt;st.inv=Math.max(0,st.inv-dt);cfg.update(dt,A);if(st.t>=(G.period||PERIOD)&&!st.over)ask()}
   st.fx.forEach(f=>f.t-=dt*.9);st.fx=st.fx.filter(f=>f.t>0);
   const pr=$('#apr');if(pr)pr.style.width=Math.min(100,st.t/(G.period||PERIOD)*100)+'%';
   cfg.draw&&cfg.draw(A,dt);raf=requestAnimationFrame(loop)};
  raf=requestAnimationFrame(loop);A.hud();countdown(()=>{st.paused=false;startMusic(G.cur)})};
 return A}
// chữ bay lên cho game dạng DOM
function domFx(A,wrap){A.st.fx.forEach(f=>{if(f.el)return;const e=document.createElement('div');e.className='ar-fx';e.textContent=f.s;e.style.cssText=`left:${f.X??50}%;top:${f.Y??40}%;color:${f.c}`;wrap.appendChild(e);f.el=e;later(()=>e.remove(),900)})}

/* ================= KHỦNG LONG CHẠY ================= */
function dino(g,lid){const SK=skin('dino');let S,x,dy=0,vy=0,tt=0,road=0,obs=[],coins=[],sp=250,nextO=1.2,nextC=.6,shield=0;const DX=80;
 const A=arcade(g,lid,{music:'race',tip:'Nhảy qua xương rồng 🌵, ăn đồng xu 🪙! Bấm NHẢY, phím Space hoặc chạm màn hình.',html:'<canvas id="cv" style="height:min(48vh,360px)"></canvas>',ctl:'<div class="rc-ctl"><button class="btn sun" id="jp">⬆️ NHẢY</button></div>',rightMsg:'Khiên bảo vệ 6 giây 🛡️',
  onRight:()=>{shield=6},
  update(dt,A){tt+=dt;sp=Math.min(420,sp+dt*3);road+=sp*dt;shield=Math.max(0,shield-dt);vy+=1900*dt;dy+=vy*dt;if(dy>0){dy=0;vy=0}
   const GY=S.H-46;nextO-=dt;nextC-=dt;
   if(nextO<=0){obs.push({x:S.W+20,h:34+Math.random()*26,w:26+Math.random()*12,passed:false});nextO=1+Math.random()*1.3}
   if(nextC<=0){coins.push({x:S.W+20,y:GY-40-Math.random()*110,on:true});nextC=.5+Math.random()*.8}
   obs.forEach(o=>{o.x-=sp*dt;if(o.hit)return;const hit=o.x<DX+38&&o.x+o.w>DX+6&&dy>-o.h+4;if(hit){o.hit=true;if(!shield)A.hurt(DX,GY-90)}else if(!o.passed&&o.x+o.w<DX){o.passed=true;A.add(1)}});
   coins.forEach(c=>{c.x-=sp*dt;if(c.on&&Math.abs(c.x-(DX+22))<26&&Math.abs(c.y-(GY+dy-50))<40){c.on=false;sfx('coin');A.add(2,c.x,c.y)}});
   obs=obs.filter(o=>o.x>-60);coins=coins.filter(c=>c.x>-30&&c.on)},
  draw(A){const W=S.W,H=S.H,GY=H-46;const sky=x.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#8fd3ff');sky.addColorStop(1,'#e6f7ff');x.fillStyle=sky;x.fillRect(0,0,W,H);
   x.fillStyle='#fff';for(let i=0;i<4;i++){const cx=((i*260-road*.2)%(W+200)+W+200)%(W+200)-100;x.beginPath();x.ellipse(cx,40+i%2*30,50,16,0,0,7);x.fill()}
   x.fillStyle='#a5d66b';x.fillRect(0,GY,W,H-GY);x.fillStyle='#8cc152';for(let i=0;i<W/40+2;i++)x.fillRect(i*40-road%40,GY+14,20,4);x.fillStyle='#6b4f2a';x.fillRect(0,GY,W,4);
   obs.forEach(o=>{x.fillStyle=o.hit?'#9bb98a':'#2f9e44';x.beginPath();x.roundRect(o.x,GY-o.h,o.w,o.h,8);x.fill();x.fillRect(o.x-8,GY-o.h*.7,8,6);x.fillRect(o.x+o.w,GY-o.h*.55,8,6)});
   coins.forEach(c=>{x.fillStyle='#ffc21a';x.beginPath();x.arc(c.x,c.y,10,0,7);x.fill();x.strokeStyle='#e09b00';x.lineWidth=3;x.stroke()});
   const by=GY+dy,leg=Math.sin(tt*18)*(dy===0?6:0);if(A.st.inv>0&&((A.st.inv*10|0)%2))x.globalAlpha=.4;
   x.fillStyle=SK.col;x.beginPath();x.roundRect(DX,by-62,46,42,14);x.fill();x.beginPath();x.roundRect(DX+24,by-86,36,30,10);x.fill();x.beginPath();x.moveTo(DX,by-52);x.lineTo(DX-22,by-44);x.lineTo(DX,by-34);x.fill();
   x.fillRect(DX+8,by-22,9,22+leg);x.fillRect(DX+28,by-22,9,22-leg);x.fillStyle='#fff';x.beginPath();x.arc(DX+48,by-76,6,0,7);x.fill();x.fillStyle='#1d2a4d';x.beginPath();x.arc(DX+50,by-76,3,0,7);x.fill();x.fillRect(DX+44,by-64,14,3);
   if(SK.hat){x.font='30px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(SK.hat,DX+42,by-100)}x.globalAlpha=1;
   if(shield){x.strokeStyle='#3aa0ff';x.lineWidth=4;x.beginPath();x.arc(DX+28,by-50,52,0,7);x.stroke()}
   A.st.fx.forEach(f=>{x.globalAlpha=Math.max(0,f.t);txt(x,f.s,f.X??W/2,(f.Y??H/2)-(1-f.t)*40,24,f.c);x.globalAlpha=1})}});
 S=cvsSetup();x=S.x;
 const jump=()=>{if(dy===0&&!A.st.paused){vy=-680;sfx('tick')}};
 keyH=e=>{if(e.code==='Space'||e.key==='ArrowUp'){e.preventDefault();jump()}};addEventListener('keydown',keyH);$('#jp').onclick=jump;S.cv.onpointerdown=jump;
 A.start()}

/* ================= ĐUA XE ================= */
function race(g,lid){let S,x,lane=1,carX=.5,road=0,sp=300,cars=[],coins=[],nextE=1,nextC=.4,turbo=0;
 const A=arcade(g,lid,{music:'race',tip:'Lái xe né xe khác 🚙, ăn đồng xu 🪙! Dùng ⬅️ ➡️, vuốt hoặc chạm vào làn đường.',html:'<canvas id="cv" style="height:min(55vh,440px)"></canvas>',ctl:'<div class="rc-ctl"><button class="btn ghost" id="lf" aria-label="Sang trái">⬅️</button><button class="btn ghost" id="rt" aria-label="Sang phải">➡️</button></div>',rightMsg:'Tăng tốc TURBO 🚀',
  onRight:()=>{turbo=5},
  update(dt,A){turbo=Math.max(0,turbo-dt);const v=(sp+(turbo?260:0))*dt;sp=Math.min(460,sp+dt*2.5);road+=v;carX+=((lane+.5)/3-carX)*Math.min(1,dt*10);
   nextE-=dt;nextC-=dt;const H=S.H,MY=H-80;
   if(nextE<=0){const l=Math.random()*3|0;cars.push({l,y:-60,c:['#8a6cff','#25b0a8','#ff9f43','#5b6890'][Math.random()*4|0]});nextE=.8+Math.random()*.9}
   if(nextC<=0){coins.push({l:Math.random()*3|0,y:-30,on:true});nextC=.35+Math.random()*.5}
   cars.forEach(c=>{c.y+=v*.7;if(!c.hit&&c.l===lane&&Math.abs(c.y-MY)<56){c.hit=true;if(!turbo)A.hurt(S.W/2,H/2)}});
   coins.forEach(c=>{c.y+=v;if(c.on&&c.l===lane&&Math.abs(c.y-MY)<40){c.on=false;sfx('coin');A.add(turbo?4:2,S.W*(.08+.84*(c.l+.5)/3),MY-50)}});
   cars=cars.filter(c=>c.y<H+80);coins=coins.filter(c=>c.y<H+40&&c.on)},
  draw(A){const W=S.W,H=S.H,rl=W*.08,rw=W*.84;x.fillStyle='#5cc96b';x.fillRect(0,0,W,H);x.fillStyle='#4a4f63';x.fillRect(rl,0,rw,H);
   for(let i=-1;i<H/40+1;i++){x.fillStyle=i%2?'#ff4d4d':'#fff';const yy=i*40+road%80/2;x.fillRect(rl-10,yy,10,40);x.fillRect(rl+rw,yy,10,40)}
   x.fillStyle='#fff';for(let k=1;k<3;k++)for(let y=-80;y<H;y+=80)x.fillRect(rl+rw*k/3-3,y+road%80,6,40);
   const LX=l=>rl+rw*(l+.5)/3;
   coins.forEach(c=>{x.fillStyle='#ffc21a';x.beginPath();x.arc(LX(c.l),c.y,11,0,7);x.fill();x.strokeStyle='#e09b00';x.lineWidth=3;x.stroke()});
   const car=(cx,cy,col)=>{x.save();x.translate(cx,cy);x.fillStyle='#0003';x.beginPath();x.ellipse(0,30,26,8,0,0,7);x.fill();x.fillStyle=col;x.beginPath();x.roundRect(-20,-34,40,64,12);x.fill();x.fillStyle='#fff9';x.beginPath();x.roundRect(-14,-24,28,16,5);x.fill();x.fillStyle='#1d2a4d';[[-24,-24],[16,-24],[-24,12],[16,12]].forEach(([a,b])=>{x.beginPath();x.roundRect(a,b,8,16,3);x.fill()});x.restore()};
   cars.forEach(c=>{x.globalAlpha=c.hit?.4:1;car(LX(c.l),c.y,c.c);x.globalAlpha=1});
   if(A.st.inv>0&&((A.st.inv*10|0)%2))x.globalAlpha=.4;car(rl+rw*carX,H-80,skin('car').col);x.globalAlpha=1;
   if(turbo){x.fillStyle='#ffc93c';x.beginPath();x.moveTo(rl+rw*carX-10,H-48);x.lineTo(rl+rw*carX,H-20+Math.random()*14);x.lineTo(rl+rw*carX+10,H-48);x.fill()}
   A.st.fx.forEach(f=>{x.globalAlpha=Math.max(0,f.t);txt(x,f.s,f.X??W/2,(f.Y??H/2)-(1-f.t)*40,24,f.c);x.globalAlpha=1})}});
 S=cvsSetup();x=S.x;const steer=d=>{lane=Math.max(0,Math.min(2,lane+d));sfx('tick')};
 keyH=e=>{if(e.key==='ArrowLeft'){steer(-1);e.preventDefault()}if(e.key==='ArrowRight'){steer(1);e.preventDefault()}};addEventListener('keydown',keyH);
 $('#lf').onclick=()=>steer(-1);$('#rt').onclick=()=>steer(1);
 S.cv.onpointerdown=e=>{const r=S.cv.getBoundingClientRect();const p=(e.clientX-r.left)/r.width;lane=p<.36?0:p<.64?1:2;sfx('tick')};
 A.start()}

/* ================= PHI THUYỀN ================= */
function space(g,lid){let S,x,shipX=.5,mv=0,rocks=[],bul=[],boom=[],stars,items=[],cool=0,triple=0,nextR=.8,nextI=3;
 const A=arcade(g,lid,{music:'tense',tip:'Phi thuyền tự bắn 🔥. Lái né thiên thạch ☄️, nhặt ngôi sao ⭐! Giữ ⬅️ ➡️ hoặc kéo trên màn hình.',html:'<canvas id="cv" style="height:min(55vh,440px);touch-action:none"></canvas>',ctl:'<div class="rc-ctl"><button class="btn ghost" id="lf" aria-label="Sang trái">⬅️</button><button class="btn ghost" id="rt" aria-label="Sang phải">➡️</button></div>',rightMsg:'Bắn 3 tia 6 giây 💥',
  onRight:()=>{triple=6},
  update(dt,A){const W=S.W,H=S.H,SY=H-46;shipX=Math.max(.05,Math.min(.95,shipX+mv*dt*.9));cool-=dt;triple=Math.max(0,triple-dt);
   if(cool<=0){cool=.28;const X=shipX*W;bul.push({x:X,y:SY-30,vx:0});if(triple){bul.push({x:X,y:SY-30,vx:-120},{x:X,y:SY-30,vx:120})}}
   bul.forEach(b=>{b.y-=560*dt;b.x+=b.vx*dt});bul=bul.filter(b=>b.y>-20);
   nextR-=dt;nextI-=dt;if(nextR<=0){rocks.push({x:Math.random()*.9+.05,y:-30,v:70+Math.random()*60+A.st.cp*8,r:16+Math.random()*14,hp:1+(Math.random()<.3),a:0});nextR=.55+Math.random()*.6}
   if(nextI<=0){items.push({x:Math.random()*.9+.05,y:-20});nextI=2.5+Math.random()*2}
   rocks.forEach(r=>{r.y+=r.v*dt;r.a+=dt;const RX=r.x*W;for(const b of bul){if(Math.hypot(b.x-RX,b.y-r.y)<r.r+6){b.y=-99;r.hp--;if(r.hp<=0){r.dead=true;sfx('pop');A.add(2,RX,r.y);for(let i=0;i<12;i++){const a=Math.random()*6.3,s=60+Math.random()*100;boom.push({x:RX,y:r.y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:1})}}break}}
    if(!r.dead&&Math.hypot(RX-shipX*W,r.y-SY)<r.r+20){r.dead=true;A.hurt(RX,r.y)}});
   items.forEach(it=>{it.y+=90*dt;if(!it.got&&Math.hypot(it.x*W-shipX*W,it.y-SY)<34){it.got=true;sfx('coin');A.add(5,it.x*W,it.y)}});
   rocks=rocks.filter(r=>!r.dead&&r.y<H+40);items=items.filter(i=>!i.got&&i.y<H+20);boom.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.t-=dt*1.5});boom=boom.filter(p=>p.t>0)},
  draw(A,dt){const W=S.W,H=S.H;const bg=x.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#0b1433');bg.addColorStop(1,'#2b1d5e');x.fillStyle=bg;x.fillRect(0,0,W,H);
   x.fillStyle='#fff';stars.forEach(s=>{if(!A.st.paused)s.y=(s.y+dt*.03*s.s)%1;x.globalAlpha=.4+s.s/4;x.fillRect(s.x*W,s.y*H,s.s,s.s)});x.globalAlpha=1;
   rocks.forEach(r=>{x.save();x.translate(r.x*W,r.y);x.rotate(r.a);x.fillStyle=r.hp>1?'#a0522d':'#8a7560';x.beginPath();for(let i=0;i<9;i++){const a=i/9*6.283,rr=r.r+(i%3)*3;x.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}x.closePath();x.fill();x.restore()});
   x.font='26px sans-serif';x.textAlign='center';x.textBaseline='middle';items.forEach(it=>x.fillText('⭐',it.x*W,it.y));
   x.fillStyle='#ffe066';bul.forEach(b=>{x.beginPath();x.roundRect(b.x-3,b.y-10,6,16,3);x.fill()});
   boom.forEach(p=>{x.globalAlpha=Math.max(0,p.t);x.fillStyle='#ffb020';x.beginPath();x.arc(p.x,p.y,3,0,7);x.fill()});x.globalAlpha=1;
   const SX=shipX*W,SY=H-46;if(A.st.inv>0&&((A.st.inv*10|0)%2))x.globalAlpha=.4;x.fillStyle='#ff9f43';x.beginPath();x.moveTo(SX-10,SY+16);x.lineTo(SX,SY+28+Math.random()*10);x.lineTo(SX+10,SY+16);x.fill();x.fillStyle=skin('ship').col;x.beginPath();x.moveTo(SX,SY-30);x.lineTo(SX+24,SY+18);x.lineTo(SX-24,SY+18);x.closePath();x.fill();x.fillStyle='#3aa0ff';x.beginPath();x.arc(SX,SY-2,8,0,7);x.fill();x.fillStyle='#ff6b8b';x.fillRect(SX-28,SY+6,8,14);x.fillRect(SX+20,SY+6,8,14);x.globalAlpha=1;
   A.st.fx.forEach(f=>{x.globalAlpha=Math.max(0,f.t);txt(x,f.s,f.X??W/2,(f.Y??H/2)-(1-f.t)*40,24,f.c);x.globalAlpha=1})}});
 S=cvsSetup();x=S.x;stars=Array.from({length:70},()=>({x:Math.random(),y:Math.random(),s:Math.random()*2+.5}));
 keyH=e=>{if(e.key==='ArrowLeft'){mv=-1;e.preventDefault()}if(e.key==='ArrowRight'){mv=1;e.preventDefault()}};G._ku=e=>{if((e.key==='ArrowLeft'&&mv<0)||(e.key==='ArrowRight'&&mv>0))mv=0};addEventListener('keydown',keyH);addEventListener('keyup',G._ku);
 const hold=(id,d)=>{const b=$(id);b.onpointerdown=e=>{e.preventDefault();mv=d};b.onpointerup=b.onpointerleave=b.onpointercancel=()=>{if(mv===d)mv=0}};hold('#lf',-1);hold('#rt',1);
 const drag=e=>{const r=S.cv.getBoundingClientRect();shipX=Math.max(.05,Math.min(.95,(e.clientX-r.left)/r.width))};S.cv.onpointerdown=e=>{drag(e);S.cv.onpointermove=drag};S.cv.onpointerup=S.cv.onpointercancel=()=>S.cv.onpointermove=null;
 A.start()}

/* ================= RẮN SĂN MỒI ================= */
function snake(g,lid){const CO=14,RO=10;let S,x,sn,dir,nd,food=[],grow=0,acc=0,flash=0;
 const A=arcade(g,lid,{music:'happy',tip:'Điều khiển rắn ăn táo 🍎 để dài ra! Đừng cắn vào đuôi nhé. Dùng phím mũi tên, vuốt hoặc nút bấm.',html:'<canvas id="cv" style="height:auto;aspect-ratio:7/5;max-height:58vh"></canvas>',
  ctl:'<div class="pad"><button class="btn ghost" data-d="0,-1" aria-label="Lên">⬆️</button><button class="btn ghost" data-d="-1,0" aria-label="Trái">⬅️</button><button class="btn ghost" data-d="1,0" aria-label="Phải">➡️</button><button class="btn ghost" data-d="0,1" aria-label="Xuống">⬇️</button></div>',rightMsg:'Táo vàng xuất hiện 🍏✨',
  onRight:()=>{for(let i=0;i<3;i++)food.push({...free(),gold:true})},
  update(dt,A){acc+=dt;const spd=Math.max(.13,.24-A.st.cp*.015);while(acc>spd&&!A.st.over){acc-=spd;step(A)}flash=Math.max(0,flash-dt)},
  draw(A){const W=S.W,H=S.H,c=Math.min(W/CO,H/RO),ox=(W-c*CO)/2,oy=(H-c*RO)/2;x.clearRect(0,0,W,H);
   for(let i=0;i<CO;i++)for(let j=0;j<RO;j++){x.fillStyle=(i+j)%2?'#9be07a':'#aee88f';x.fillRect(ox+i*c,oy+j*c,c+.5,c+.5)}
   if(flash){x.fillStyle=`rgba(255,107,139,${flash})`;x.fillRect(ox,oy,c*CO,c*RO)}
   x.font=`${c*.8}px sans-serif`;x.textAlign='center';x.textBaseline='middle';food.forEach(f=>x.fillText(f.gold?'🍏':'🍎',ox+(f.x+.5)*c,oy+(f.y+.55)*c));
   const K=skin('snake');sn.forEach((s,i)=>{x.fillStyle=i?(K.rainbow?`hsl(${(i*40+performance.now()/10)%360},85%,60%)`:(i%2?K.col:(K.col2||K.col))):K.head;x.beginPath();x.roundRect(ox+s.x*c+2,oy+s.y*c+2,c-4,c-4,c*.35);x.fill()});
   const h=sn[0],HX=ox+(h.x+.5)*c,HY=oy+(h.y+.5)*c;x.fillStyle='#fff';[-1,1].forEach(a=>{const ex=HX+dir.x*c*.15+(dir.y?a*c*.18:0),ey=HY+dir.y*c*.15+(dir.x?a*c*.18:0);x.beginPath();x.arc(ex,ey,c*.12,0,7);x.fill()});
   A.st.fx.forEach(f=>{x.globalAlpha=Math.max(0,f.t);txt(x,f.s,W/2,H/2-(1-f.t)*40,26,f.c);x.globalAlpha=1})}});
 const reset=()=>{sn=[{x:4,y:5},{x:3,y:5},{x:2,y:5}];dir={x:1,y:0};nd=dir};reset();
 const free=()=>{for(let i=0;i<200;i++){const c={x:Math.random()*CO|0,y:Math.random()*RO|0};if(sn.some(s=>s.x===c.x&&s.y===c.y)||food.some(f=>f.x===c.x&&f.y===c.y))continue;return c}return{x:0,y:0}};
 food=[free(),free()];
 const step=A=>{dir=nd;const h={x:(sn[0].x+dir.x+CO)%CO,y:(sn[0].y+dir.y+RO)%RO};
  if(sn.slice(0,-1).some(s=>s.x===h.x&&s.y===h.y)){flash=.5;A.hurt();reset();return}
  sn.unshift(h);const fi=food.findIndex(f=>f.x===h.x&&f.y===h.y);
  if(fi>=0){const f=food.splice(fi,1)[0];sfx('coin');A.add(f.gold?10:3);grow+=f.gold?1:2;if(!f.gold||food.length<2)food.push(free())}
  if(grow>0)grow--;else sn.pop()};
 S=cvsSetup();x=S.x;
 const turn=(dx,dy)=>{if(dx===-dir.x&&dy===-dir.y)return;nd={x:dx,y:dy}};
 keyH=e=>{const m={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];if(m){e.preventDefault();turn(...m)}};addEventListener('keydown',keyH);
 C.app.querySelectorAll('.pad [data-d]').forEach(b=>b.onclick=()=>turn(...b.dataset.d.split(',').map(Number)));
 let sx=null,sy=null;S.cv.addEventListener('touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});S.cv.addEventListener('touchend',e=>{if(sx==null)return;const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;if(Math.max(Math.abs(dx),Math.abs(dy))>20){Math.abs(dx)>Math.abs(dy)?turn(Math.sign(dx),0):turn(0,Math.sign(dy))}sx=null});
 A.start()}

/* ================= BẮN BÓNG BAY ================= */
function balloons(g,lid){let sky,next=.3,rain=0;const BC=['#ff6b8b','#3aa0ff','#2ecf9a','#ffb020','#8a6cff'];
 const A=arcade(g,lid,{music:'happy',tip:'Chạm vào bóng bay 🎈 để bắn! Bóng ⭐ được nhiều điểm. Coi chừng bóng 💣 nhé!',html:'<div class="bb-sky ar-sky" id="sky"><div class="bb-cloud" style="top:10%;left:-10%"></div><div class="bb-cloud" style="top:45%;left:40%;animation-delay:-12s"></div></div>',rightMsg:'Mưa bóng ngôi sao ⭐',
  onRight:()=>{rain=5},
  update(dt,A){rain=Math.max(0,rain-dt);next-=dt;if(next<=0){spawn(A);next=rain?.18:.55+Math.random()*.4}
   sky.querySelectorAll('.ab').forEach(b=>{let y=+b.dataset.y-dt*(+b.dataset.v);b.dataset.y=y;b.style.top=y+'%';if(y<-25)b.remove()});domFx(A,sky)}});
 sky=$('#sky');
 const spawn=A=>{const r=Math.random();const kind=rain?'star':r<.16?'bomb':r<.3?'star':'n';const b=document.createElement('button');b.className='ab '+kind;b.dataset.y=105;b.dataset.v=(14+Math.random()*10+A.st.cp*1.5)*(kind==='star'?1.2:1);
  b.style.cssText=`left:${4+Math.random()*82}%;top:105%;--bc:${kind==='bomb'?'#3a3f55':BC[Math.random()*BC.length|0]}`;b.innerHTML=kind==='bomb'?'💣':kind==='star'?'⭐':'';b.setAttribute('aria-label',kind==='bomb'?'Bom':'Bóng bay');
  b.onpointerdown=e=>{e.preventDefault();if(A.st.paused||b.classList.contains('gone'))return;b.classList.add('gone');const X=parseFloat(b.style.left)+5,Y=+b.dataset.y;if(kind==='bomb'){A.hurt(X,Y)}else{sfx('pop');A.add(kind==='star'?5:1,X,Y)}later(()=>b.remove(),250)};sky.appendChild(b)};
 A.start()}

/* ================= ĐẬP CHUỘT CHŨI ================= */
function mole(g,lid){let ms,next=.4,gold=0;
 const A=arcade(g,lid,{music:'happy',tip:'Đập 🔨 thật nhanh vào chuột chũi 🐹! Chuột vàng 🌟 được nhiều điểm. Đừng đập vào bom 💣 nhé!',html:`<div class="mole-field ar-mole" id="mf">${[...Array(9)].map((_,i)=>`<div class="hole"><button class="mole" data-h="${i}" aria-label="Lỗ ${i+1}"><span class="mf"></span></button></div>`).join('')}</div>`,rightMsg:'Chuột vàng tràn ngập 🌟',
  onRight:()=>{gold=5},
  update(dt,A){gold=Math.max(0,gold-dt);next-=dt;if(next<=0){pop(A);next=Math.max(.35,.75-A.st.cp*.05)}domFx(A,$('#mf'))}});
 ms=[...C.app.querySelectorAll('.mole')];
 const down=m=>{m.classList.remove('up','hit');m.dataset.k=''};
 const pop=A=>{const free=ms.filter(m=>!m.classList.contains('up'));if(!free.length)return;const m=free[Math.random()*free.length|0];const r=Math.random();const k=gold?'gold':r<.18?'bomb':r<.3?'gold':'n';m.dataset.k=k;m.querySelector('.mf').textContent=k==='bomb'?'💣':k==='gold'?'🌟':'🐹';m.classList.add('up');const tok=Math.random();m.dataset.t=tok;later(()=>{if(m.dataset.t==tok)down(m)},1100+Math.random()*500)};
 ms.forEach(m=>m.onpointerdown=e=>{e.preventDefault();if(A.st.paused||!m.classList.contains('up')||m.classList.contains('hit'))return;m.classList.add('hit');const k=m.dataset.k;const i=+m.dataset.h,X=(i%3)*33+16,Y=(i/3|0)*33+10;if(k==='bomb'){A.hurt(X,Y)}else{m.querySelector('.mf').textContent='😵';sfx('pop');A.add(k==='gold'?5:2,X,Y)}later(()=>down(m),300)});
 A.start()}

/* ================= CÂU CÁ ================= */
function fishing(g,lid){let sea,next=.3,lucky=0;const FISH=['🐟','🐠','🐡'];
 const A=arcade(g,lid,{music:'calm',tip:'Chạm vào cá 🐟 để câu! Cá hiếm 🐠 được nhiều điểm. Đừng câu nhầm cá mập 🦈 nhé!',html:'<div class="sea" id="sea"><div class="boat">🚣</div><i class="line" id="ln"></i><span class="weed" style="left:6%">🌿</span><span class="weed" style="left:44%">🪸</span><span class="weed" style="left:84%">🌿</span></div>',rightMsg:'Rương kho báu xuất hiện 💎',
  onRight:()=>{lucky=1},
  update(dt,A){next-=dt;if(next<=0){spawn(A);next=.7+Math.random()*.5}
   sea.querySelectorAll('.af').forEach(f=>{if(f.dataset.c)return;let X=+f.dataset.x+dt*(+f.dataset.v);f.dataset.x=X;f.style.left=X+'%';if(X<-15||X>110)f.remove()});domFx(A,sea)}});
 sea=$('#sea');
 const spawn=A=>{const r=Math.random();const k=lucky?'chest':r<.17?'shark':r<.32?'rare':'n';lucky=0;const dirR=Math.random()<.5;const f=document.createElement('button');f.className='af';
  f.dataset.x=dirR?-12:106;f.dataset.v=(dirR?1:-1)*(10+Math.random()*9+A.st.cp*1.2)*(k==='shark'?1.3:1);f.style.cssText=`top:${28+Math.random()*58}%;left:${f.dataset.x}%;transform:scaleX(${dirR?-1:1})`;
  f.textContent=k==='shark'?'🦈':k==='chest'?'💎':k==='rare'?'🐠':FISH[Math.random()*3|0];
  f.onpointerdown=e=>{e.preventDefault();if(A.st.paused||f.dataset.c)return;f.dataset.c=1;const X=+f.dataset.x,Y=parseFloat(f.style.top);const ln=$('#ln');const R=f.getBoundingClientRect(),SR=sea.getBoundingClientRect();ln.style.transition='none';ln.style.left=(R.left-SR.left+R.width/2)+'px';ln.style.height='0px';ln.offsetHeight;ln.style.transition='height .25s';ln.style.height=(R.top-SR.top+R.height/2)+'px';sfx('whoosh');
   later(()=>{if(k==='shark'){A.hurt(X,Y);f.remove()}else{sfx('coin');A.add(k==='chest'?10:k==='rare'?5:2,X,Y);f.style.transition='top .5s';f.style.top='-10%'}ln.style.height='0px';later(()=>f.remove(),500)},260)};sea.appendChild(f)};
 A.start()}

/* ================= XU, CỬA HÀNG & HUY HIỆU ================= */
const SKINS=[
 {id:'car-red',game:'car',name:'Xe đỏ',col:'#ff4d4d',price:0},{id:'car-blue',game:'car',name:'Xe xanh dương',col:'#3aa0ff',price:20},{id:'car-pink',game:'car',name:'Xe hồng',col:'#ff6bd5',price:30},{id:'car-gold',game:'car',name:'Xe vàng kim',col:'#ffc21a',price:60},
 {id:'dino-green',game:'dino',name:'Khủng long xanh lá',col:'#2ecf9a',price:0},{id:'dino-purple',game:'dino',name:'Khủng long tím',col:'#8a6cff',price:20},{id:'dino-orange',game:'dino',name:'Khủng long cam',col:'#ff9f43',price:30},{id:'dino-crown',game:'dino',name:'Khủng long đội vương miện',col:'#2ecf9a',hat:'👑',price:50},
 {id:'ship-white',game:'ship',name:'Phi thuyền trắng',col:'#e8eefc',price:0},{id:'ship-mint',game:'ship',name:'Phi thuyền bạc hà',col:'#7ff0c8',price:25},{id:'ship-gold',game:'ship',name:'Phi thuyền vàng',col:'#ffd43b',price:60},
 {id:'snake-orange',game:'snake',name:'Rắn cam',col:'#ff9f43',col2:'#ffb020',head:'#ff6b2b',price:0},{id:'snake-blue',game:'snake',name:'Rắn xanh',col:'#3aa0ff',col2:'#6cc0ff',head:'#1f6fd6',price:25},{id:'snake-rainbow',game:'snake',name:'Rắn cầu vồng',rainbow:true,col:'#ff6b8b',head:'#8a6cff',price:50}];
const GAMENAME={car:'🏎️ Đua xe',dino:'🦖 Khủng long',ship:'🚀 Phi thuyền',snake:'🐍 Rắn săn mồi'};
function shop(){const p=C.prog();p.shop=p.shop||{coins:0,earned:0,own:[],eq:{},plays:0,flags:{}};return p}
function skin(game){const p=shop();const id=p.shop.eq[game];return SKINS.find(s=>s.id===id)||SKINS.find(s=>s.game===game&&s.price===0)}
const BADGES=[
 {id:'first',icon:'🎮',name:'Lần đầu chơi',d:'Chơi xong 1 game',ok:s=>s.plays>=1},
 {id:'ten',icon:'🔥',name:'Chăm chỉ',d:'Chơi xong 10 game',ok:s=>s.plays>=10},
 {id:'rich',icon:'🪙',name:'Hũ vàng',d:'Kiếm được 100 xu',ok:s=>s.earned>=100},
 {id:'bell',icon:'🔔',name:'Rung chuông vàng',d:'Leo hết tháp chuông vàng',ok:s=>s.flags.bell},
 {id:'race',icon:'🏆',name:'Tay đua số 1',d:'Thắng Robot trong Đua xe',ok:s=>s.flags.race},
 {id:'memo',icon:'🧠',name:'Trí nhớ siêu đỉnh',d:'Lật hết thẻ trong Lật thẻ trí nhớ',ok:s=>s.flags.memo},
 {id:'art',icon:'🎨',name:'Hoạ sĩ nhí',d:'Hoàn thành tranh tô màu hoặc vẽ tranh',ok:s=>s.flags.art},
 {id:'skin',icon:'👕',name:'Thời trang',d:'Mua 1 trang phục trong cửa hàng',ok:s=>s.own.length>=1},
 {id:'quiz3',icon:'💯',name:'Học giỏi',d:'Đúng 100% trắc nghiệm 3 bài',ok:(s,p)=>Object.values(p.lessons||{}).filter(r=>r.ever||r.perfect).length>=3},
 {id:'quiz10',icon:'🌟',name:'Siêu sao',d:'Đúng 100% trắc nghiệm 10 bài',ok:(s,p)=>Object.values(p.lessons||{}).filter(r=>r.ever||r.perfect).length>=10}];
const gotBadges=p=>BADGES.filter(b=>b.ok(p.shop,p)).map(b=>b.id);
// cộng xu sau mỗi game, trả về số xu và huy hiệu mới
function reward(score,flag){const p=shop();const before=gotBadges(p);const coins=Math.max(1,Math.round(score/10));p.shop.coins+=coins;p.shop.earned+=coins;p.shop.plays++;if(flag)p.shop.flags[flag]=true;C.saveProg(p);const nb=BADGES.filter(b=>!before.includes(b.id)&&b.ok(p.shop,p));return{coins,nb,total:p.shop.coins}}
function shopPage(){const p=shop(),s=p.shop,mine=gotBadges(p);
 C.app.innerHTML=`<div class="gm-top"><button class="btn ghost" id="gback">← Chọn game</button><span class="sp"></span><span class="chip coin">🪙 <b>${s.coins}</b> xu</span></div>
 <section class="card"><h2 style="margin-top:0">🛍️ Cửa hàng trang phục</h2><p style="color:var(--mute);font-weight:700;margin-top:-6px">Chơi game để kiếm xu 🪙 rồi đổi trang phục cho xe, khủng long, phi thuyền và rắn nhé!</p>
 ${Object.keys(GAMENAME).map(gm=>`<h3 class="topic">${GAMENAME[gm]}</h3><div class="shop-row">${SKINS.filter(k=>k.game===gm).map(k=>{const own=k.price===0||s.own.includes(k.id),eq=skin(gm).id===k.id;return`<button class="sk ${eq?'eq':''}" data-sk="${k.id}"><span class="sw" style="background:${k.rainbow?'linear-gradient(90deg,#ff6b8b,#ffc93c,#2ecf9a,#3aa0ff,#8a6cff)':k.col}">${k.hat||''}</span><b>${k.name}</b><small>${eq?'✅ Đang dùng':own?'Bấm để mặc':'🪙 '+k.price+' xu'}</small></button>`}).join('')}</div>`).join('')}</section>
 <section class="card"><h2 style="margin-top:0">🏅 Bộ sưu tập huy hiệu <small style="font-size:16px;color:var(--mute)">${mine.length}/${BADGES.length}</small></h2><div class="badges">${BADGES.map(b=>`<div class="bd ${mine.includes(b.id)?'on':''}"><span>${mine.includes(b.id)?b.icon:'🔒'}</span><b>${b.name}</b><small>${b.d}</small></div>`).join('')}</div></section>`;
 $('#gback').onclick=()=>C.go(G.last?'game-'+G.last:'');
 C.app.querySelectorAll('[data-sk]').forEach(b=>b.onclick=()=>{const k=SKINS.find(x=>x.id===b.dataset.sk);const p=shop();const own=k.price===0||p.shop.own.includes(k.id);
  if(!own){if(p.shop.coins<k.price){sfx('bad');b.querySelector('small').textContent='Chưa đủ xu 😅';return}p.shop.coins-=k.price;p.shop.own.push(k.id);sfx('coin');C.confetti()}else sfx('tick');p.shop.eq[k.game]=k.id;C.saveProg(p);shopPage()})}

/* ================= LẬT THẺ TRÍ NHỚ ================= */
function memory(g,lid){G.cur='calm';startMusic('calm');const pairs=kwPool(lid,6);let open=[],lock=false,found=0,moves=0,score=0,t0=Date.now();
 const cards=C.shuffle(pairs.flatMap((w,i)=>[{i,t:w[0],en:1},{i,t:w[1],en:0}]));
 shell(g,lid,`<div class="hud"><span class="chip">🧠 Cặp <b id="mf">0</b>/${pairs.length}</span><span class="chip">👆 Lượt <b id="mm">0</b></span><span class="chip">⭐ <b id="ms">0</b></span></div><p class="gm-tip">Lật 2 thẻ: tìm từ <b>tiếng Anh</b> và <b>nghĩa tiếng Việt</b> giống nhau nhé!</p><div class="mem" id="mem">${cards.map((c,k)=>`<button class="mc" data-k="${k}" aria-label="Thẻ ${k+1}"><span class="back">❓</span><span class="face ${c.en?'en':''}">${C.esc(c.t)}</span></button>`).join('')}</div>`);
 const els=[...C.app.querySelectorAll('.mc')];
 // cho xem nhanh 2 giây lúc đầu
 els.forEach(e=>e.classList.add('up'));lock=true;later(()=>{els.forEach(e=>e.classList.remove('up'));lock=false},2200);
 els.forEach(e=>e.onclick=()=>{if(lock||e.classList.contains('up'))return;sfx('tick');e.classList.add('up');open.push(e);if(open.length<2)return;moves++;$('#mm').textContent=moves;const [a,b]=open;const A=cards[+a.dataset.k],B=cards[+b.dataset.k];
  if(A.i===B.i){open=[];found++;score+=10;sfx('ok');a.classList.add('got');b.classList.add('got');$('#mf').textContent=found;$('#ms').textContent=score;if(found===pairs.length){const bonus=Math.max(0,30-(moves-pairs.length)*3);later(()=>endScreen(g,lid,score+bonus,'Trí nhớ siêu đỉnh! 🧠✨',`Em lật hết ${pairs.length} cặp sau ${moves} lượt (thưởng ${bonus} điểm).`,true,'memo'),700)}}
  else{lock=true;sfx('bad');later(()=>{a.classList.remove('up');b.classList.remove('up');open=[];lock=false},900)}})}


/* ================= NÔNG TRẠI (chơi lâu, lưu lại) ================= */
const SEEDS=[
 {id:'carrot',e:'🥕',n:'Cà rốt',cost:2,sell:6,t:20,lv:1},
 {id:'corn',e:'🌽',n:'Ngô',cost:5,sell:12,t:40,lv:2},
 {id:'tomato',e:'🍅',n:'Cà chua',cost:10,sell:22,t:70,lv:3},
 {id:'straw',e:'🍓',n:'Dâu tây',cost:15,sell:35,t:100,lv:4},
 {id:'pump',e:'🎃',n:'Bí ngô',cost:25,sell:60,t:150,lv:5},
 {id:'flower',e:'🌻',n:'Hoa hướng dương',cost:40,sell:90,t:200,lv:6}];
const ANIMALS=[
 {id:'chick',e:'🐔',n:'Gà',p:'egg',pe:'🥚',pn:'Trứng',price:60,sell:12,t:45,lv:2},
 {id:'cow',e:'🐄',n:'Bò',p:'milk',pe:'🥛',pn:'Sữa',price:200,sell:35,t:90,lv:4},
 {id:'sheep',e:'🐑',n:'Cừu',p:'wool',pe:'🧶',pn:'Len',price:350,sell:55,t:120,lv:6}];
const ITEMS={};SEEDS.forEach(s=>ITEMS[s.id]={e:s.e,n:s.n,sell:s.sell});ANIMALS.forEach(a=>ITEMS[a.p]={e:a.pe,n:a.pn,sell:a.sell});
const xpFor=n=>10*n*(n+1);   // điểm kinh nghiệm cần để lên cấp n+1
function farm(g,lid){G.cur='calm';startMusic('calm');
 const P=C.prog();const F=P.farm=P.farm||{money:20,water:5,fert:0,xp:0,lv:1,plots:[],animals:[],barn:{},orders:[],qi:0,right:0,streak:0};
 while(F.plots.length<12)F.plots.push(F.plots.length<4?{}:null);
 let sel=F.sel||'carrot',qBusy=false,qWait=0,lastVisit=Date.now(),msgT=null;
 const save=()=>{const p=C.prog();p.farm=F;C.saveProg(p)};
 const seed=id=>SEEDS.find(s=>s.id===id);
 const maxPlots=()=>Math.min(12,4+2*(F.lv-1));
 const QS=C.shuffle(bank(lid).filter(q=>q.o&&q.o.length>=2));
 // tính cây lớn theo thời gian thật (cả lúc tắt máy); cây khát nước ở nửa đường thì đứng lại
 const grow=(pl,now)=>{if(!pl||!pl.s)return;const S=seed(pl.s),full=S.t*1000;const dt=Math.max(0,now-(pl.last||now));pl.last=now;if(pl.g>=full)return;const half=full/2;
  let g2=pl.g+dt;if(!pl.wet&&g2>=half)g2=Math.max(pl.g,half);pl.g=Math.min(full,g2)};
 const state=pl=>{if(!pl)return'lock';if(!pl.s)return'empty';const full=seed(pl.s).t*1000;if(pl.g>=full)return'ready';if(!pl.wet&&pl.g>=full/2)return'thirsty';return'grow'};
 const newOrder=()=>{const pool=[...SEEDS.filter(s=>s.lv<=F.lv).map(s=>s.id),...ANIMALS.filter(a=>F.animals.some(x=>x.k===a.id)).map(a=>a.p)];const it=pool[Math.random()*pool.length|0];const n=2+(Math.random()*3|0);return{it,n,pay:Math.round(ITEMS[it].sell*n*1.6),xp:Math.round(ITEMS[it].sell*n/3)}};
 while(F.orders.length<2)F.orders.push(newOrder());
 shell(g,lid,`<div class="fm-hud"><span class="chip">🪙 <b id="fmM"></b></span><span class="chip">💧 <b id="fmW"></b></span><span class="chip">🧪 <b id="fmF"></b></span><span class="chip fm-lv">⭐ Cấp <b id="fmL"></b><i><b id="fmX"></b></i></span></div>
  <div class="fm-msg" id="fmMsg">Chào mừng em đến nông trại! 🌾</div>
  <div class="fm-act"><button class="btn mint" id="fmQ">🪣 Lấy nước (trả lời câu hỏi)</button><button class="btn sun" id="fmSell">🏪 Bán hết kho</button></div>
  <div class="fm-seeds" id="fmSeeds"></div>
  <div class="fm-grid" id="fmGrid"></div>
  <h3 class="fm-h">🐾 Chuồng thú</h3><div class="fm-pens" id="fmPens"></div>
  <div class="fm-two"><div><h3 class="fm-h">📦 Kho</h3><div class="fm-barn" id="fmBarn"></div></div><div><h3 class="fm-h">📋 Đơn hàng</h3><div class="fm-ord" id="fmOrd"></div></div></div>
  <p class="gm-tip">Chọn hạt rồi bấm ô đất để gieo. Cây khát 💧 thì bấm để tưới. Cây chín thì bấm để thu hoạch. Trả lời câu hỏi để có nước và phân bón 🧪!</p>
  <div class="fm-qbox" id="fmQB" hidden></div>`);
 const msg=t=>{const m=$('#fmMsg');if(!m)return;m.textContent=t;m.classList.remove('pop');void m.offsetWidth;m.classList.add('pop')};
 const fx=(el,t)=>{if(!el)return;const r=el.getBoundingClientRect(),f=document.createElement('div');f.className='fm-fly';f.textContent=t;f.style.left=r.left+r.width/2+'px';f.style.top=r.top+scrollY+'px';document.body.appendChild(f);setTimeout(()=>f.remove(),1100)};
 const addXP=n=>{F.xp+=n;while(F.xp>=xpFor(F.lv)){F.lv++;sfx('win');C.confetti();const news=[...SEEDS.filter(s=>s.lv===F.lv).map(s=>s.e+' '+s.n),...ANIMALS.filter(a=>a.lv===F.lv).map(a=>a.e+' '+a.n)];msg(`🎉 Lên cấp ${F.lv}! Mở thêm ô đất${news.length?' và '+news.join(', '):''}!`)}};
 const drawHud=()=>{$('#fmM').textContent=F.money;$('#fmW').textContent=F.water;$('#fmF').textContent=F.fert;$('#fmL').textContent=F.lv;const prev=F.lv>1?xpFor(F.lv-1):0;$('#fmX').style.width=Math.min(100,(F.xp-prev)/(xpFor(F.lv)-prev)*100)+'%'};
 const drawSeeds=()=>{$('#fmSeeds').innerHTML=SEEDS.map(s=>s.lv<=F.lv?`<button class="fm-sd${sel===s.id?' on':''}" data-sd="${s.id}">${s.e}<small>${s.n}<br>${s.cost}🪙 · ${s.t}s</small></button>`:`<button class="fm-sd lk" disabled>🔒<small>Cấp ${s.lv}</small></button>`).join('');
  C.app.querySelectorAll('[data-sd]').forEach(b=>b.onclick=()=>{sel=b.dataset.sd;F.sel=sel;sfx('tick');drawSeeds();msg('Đã chọn hạt '+seed(sel).e+' '+seed(sel).n+'. Bấm ô đất trống để gieo!')})};
 const plotHTML=(pl,i)=>{const st=state(pl);if(st==='lock'){const can=i<maxPlots();const price=30*(i-3);return`<button class="fm-pl lock" data-pl="${i}">${can?`🔒<small>Mua đất<br>${price}🪙</small>`:`🔒<small>Cấp ${Math.ceil((i-3)/2)+1}</small>`}</button>`}
  if(st==='empty')return`<button class="fm-pl empty" data-pl="${i}"><small>Đất trống</small></button>`;
  const S=seed(pl.s),full=S.t*1000,pc=pl.g/full,left=Math.ceil((full-pl.g)/1000);
  const icon=st==='ready'?S.e:pc<.25?'🌱':pc<.6?'🌿':'🪴';
  return`<button class="fm-pl ${st}" data-pl="${i}"><span class="ic">${icon}</span>${st==='ready'?'<small>Thu hoạch!</small>':st==='thirsty'?'<small>💧 Khát nước!</small>':`<small>${left}s</small>`}<i class="bar"><b style="width:${pc*100}%"></b></i></button>`};
 // cập nhật tại chỗ, không vẽ lại cả lưới để bé bấm không bị trượt
 const patch=(box,html,bind)=>{const t=document.createElement('div');t.innerHTML=html;const nw=[...t.children],old=[...box.children];
  if(nw.length!==old.length||nw.some((n,i)=>n.tagName!==old[i].tagName||n.dataset.k!==old[i].dataset.k)){box.innerHTML='';nw.forEach(n=>box.appendChild(n));bind(box);return}
  nw.forEach((n,i)=>{const o=old[i];if(o.className!==n.className)o.className=n.className;if(o.innerHTML!==n.innerHTML)o.innerHTML=n.innerHTML;o.disabled=n.disabled})};
 const drawGrid=()=>{const gEl=$('#fmGrid');if(!gEl)return;patch(gEl,F.plots.map(plotHTML).join(''),bx=>bx.querySelectorAll('[data-pl]').forEach(b=>b.onclick=()=>tapPlot(+b.dataset.pl,b)))};
 const drawPens=()=>{const now=Date.now();patch($('#fmPens'),F.animals.map((a,i)=>{const A=ANIMALS.find(x=>x.id===a.k),ready=now-a.last>=A.t*1000,left=Math.ceil((A.t*1000-(now-a.last))/1000);return`<button class="fm-an${ready?' ready':''}" data-k="an${i}" data-an="${i}"><span class="ic">${A.e}</span>${ready?`<b class="pr">${A.pe}</b><small>Nhặt ${A.pn}!</small>`:`<small>${left}s</small>`}</button>`}).join('')+
  ANIMALS.map(A=>A.lv<=F.lv?(F.animals.filter(x=>x.k===A.id).length<2?`<button class="fm-an buy" data-k="b${A.id}" data-buy="${A.id}"><span class="ic">${A.e}</span><small>Mua ${A.n}<br>${A.price}🪙</small></button>`:''):`<button class="fm-an buy" data-k="l${A.id}" disabled><span class="ic">🔒</span><small>${A.n}: cấp ${A.lv}</small></button>`).join(''),bx=>{
  bx.querySelectorAll('[data-an]').forEach(b=>b.onclick=()=>{const a=F.animals[+b.dataset.an],A=ANIMALS.find(x=>x.id===a.k);if(Date.now()-a.last<A.t*1000){sfx('tick');msg(`${A.e} ${A.n} đang làm việc, chờ chút nha!`);return}a.last=Date.now();F.barn[A.p]=(F.barn[A.p]||0)+1;addXP(2);sfx('coin');fx(b,'+1 '+A.pe);save();drawAll()});
  bx.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{const A=ANIMALS.find(x=>x.id===b.dataset.buy);if(F.money<A.price){sfx('bad');msg(`Cần ${A.price}🪙 để mua ${A.n}. Bán nông sản để có thêm xu nha!`);return}F.money-=A.price;F.animals.push({k:A.id,last:Date.now()});sfx('win');msg(`Chào mừng ${A.e} ${A.n} đến nông trại!`);save();drawAll()})})};
 const drawBarn=()=>{const ks=Object.keys(F.barn).filter(k=>F.barn[k]>0);$('#fmBarn').innerHTML=ks.length?ks.map(k=>`<span class="chip">${ITEMS[k].e} ${F.barn[k]}</span>`).join(''):'<small>Kho đang trống</small>'};
 let ordH='';const drawOrd=()=>{const h=F.orders.map((o,i)=>{const have=F.barn[o.it]||0,ok=have>=o.n;return`<div class="fm-o"><span>${ITEMS[o.it].e} × ${o.n} <small>(có ${have})</small></span><b>${o.pay}🪙</b><button class="btn ${ok?'pink':'ghost'}" data-od="${i}" ${ok?'':'disabled'}>Giao</button></div>`}).join('');if(h===ordH)return;ordH=h;$('#fmOrd').innerHTML=h;
  C.app.querySelectorAll('[data-od]').forEach(b=>b.onclick=()=>{const o=F.orders[+b.dataset.od];if((F.barn[o.it]||0)<o.n)return;F.barn[o.it]-=o.n;F.money+=o.pay;addXP(o.xp);F.orders[+b.dataset.od]=newOrder();sfx('win');fx(b,'+'+o.pay+'🪙');msg('Giao hàng thành công! Khách rất vui 😊');save();drawAll()})};
 const drawAll=()=>{if(!$('#fmGrid'))return;drawHud();drawSeeds();drawGrid();drawPens();drawBarn();drawOrd()};
 function tapPlot(i,b){const pl=F.plots[i],st=state(pl);
  if(st==='lock'){if(i>=maxPlots()){sfx('bad');msg('Lên cấp cao hơn để mở ô đất này nha!');return}const price=30*(i-3);if(F.money<price){sfx('bad');msg(`Cần ${price}🪙 để mua ô đất này.`);return}F.money-=price;F.plots[i]={};sfx('coin');msg('Em có thêm một ô đất mới! 🟫')}
  else if(st==='empty'){const S=seed(sel);if(F.money<S.cost){sfx('bad');msg(`Cần ${S.cost}🪙 để mua hạt ${S.n}. Bán nông sản trong kho nha!`);return}F.money-=S.cost;F.plots[i]={s:S.id,g:0,last:Date.now(),wet:false};sfx('pop');fx(b,'🌱');msg(`Đã gieo ${S.e} ${S.n}!`)}
  else if(st==='thirsty'){if(F.water<1){sfx('bad');msg('Hết nước rồi! Bấm 🪣 Lấy nước và trả lời câu hỏi nhé.');ask('water');return}F.water--;pl.wet=true;sfx('ok');fx(b,'💧');msg('Tưới nước xong, cây lớn tiếp nè!')}
  else if(st==='grow'){if(F.fert>0){F.fert--;pl.g=seed(pl.s).t*1000;pl.wet=true;sfx('coin');fx(b,'🧪');msg('Bón phân thần kỳ, cây chín ngay!')}else{sfx('tick');msg('Cây đang lớn. Trả lời đúng 3 câu liền để có phân bón 🧪!')}}
  else if(st==='ready'){const S=seed(pl.s);F.barn[S.id]=(F.barn[S.id]||0)+1;F.plots[i]={};addXP(Math.ceil(S.sell/3));sfx('coin');fx(b,'+1 '+S.e);msg(`Thu hoạch ${S.e} ${S.n}! Vào kho rồi.`)}
  save();drawAll()}
 $('#fmSell').onclick=()=>{let sum=0;Object.keys(F.barn).forEach(k=>{sum+=F.barn[k]*ITEMS[k].sell;F.barn[k]=0});if(!sum){sfx('bad');msg('Kho trống, chưa có gì để bán.');return}F.money+=sum;sfx('win');fx($('#fmSell'),'+'+sum+'🪙');msg(`Bán được ${sum}🪙! Nhớ để dành hàng cho đơn hàng nha.`);save();drawAll()};
 // câu hỏi: đúng được 3 nước, đúng 3 câu liền được phân bón; sai thì chờ 5 giây
 function ask(kind){if(qBusy)return;if(Date.now()<qWait){msg('Đợi '+Math.ceil((qWait-Date.now())/1000)+' giây rồi thử lại nha!');return}if(!QS.length)return;qBusy=true;
  const q=prep(QS[F.qi++%QS.length],4);const box=$('#fmQB');box.hidden=false;
  box.innerHTML=`<div class="fm-qin"><div class="fm-qh">${kind==='visit'?'🦉 Cú Bông ghé thăm! Trả lời đúng được 30🪙':'🪣 Trả lời đúng để lấy 3 💧'}</div>${`<div class="gm-q">${C.esc(q.q)}</div><div class="gm-opts">${q.o.map((o,k)=>`<button class="gm-opt" data-k="${k}" style="--oc:${COL[k]}"><b>${'ABCD'[k]}</b><span>${C.esc(o)}</span></button>`).join('')}</div>`}${kind==='visit'?'<button class="btn ghost" id="fmSkip">Để sau</button>':''}</div>`;
  const close=()=>{box.hidden=true;box.innerHTML='';qBusy=false;drawAll()};const sk=$('#fmSkip');if(sk)sk.onclick=close;
  box.querySelectorAll('.gm-opt').forEach(b=>b.onclick=()=>{const k=+b.dataset.k;box.querySelectorAll('.gm-opt').forEach(x=>x.disabled=true);
   if(k===q.a){b.classList.add('ok');sfx('ok');F.right++;F.streak++;if(kind==='visit'){F.money+=30;msg('Đúng rồi! Cú Bông tặng em 30🪙 🎁')}else{F.water+=3;msg('Đúng rồi! +3 💧')}if(F.streak%3===0){F.fert++;msg('Đúng 3 câu liền! Thưởng 1 phân bón 🧪')}addXP(3)}
   else{b.classList.add('bad');box.querySelector(`.gm-opt[data-k="${q.a}"]`).classList.add('ok');sfx('bad');F.streak=0;qWait=Date.now()+5000;msg('Chưa đúng. Nhớ đáp án màu xanh nha! Đợi 5 giây rồi thử lại.')}
   save();later(close,k===q.a?900:2200)})}
 $('#fmQ').onclick=()=>ask('water');
 // mỗi giây: cây lớn, thú làm việc; khoảng 2 phút có khách ghé hỏi bài
 const tick=()=>{const now=Date.now();F.plots.forEach(pl=>grow(pl,now));if(!qBusy&&now-lastVisit>120000){lastVisit=now;ask('visit')}if(!$('#fmGrid'))return;drawHud();drawGrid();drawPens();drawOrd()};
 const now0=Date.now();F.plots.forEach(pl=>grow(pl,now0));save();drawAll();
 const away=F.seen?Math.round((now0-F.seen)/60000):0;F.seen=now0;if(away>=1)msg(`Chào em quay lại! Em đi vắng ${away} phút, cây đã lớn thêm rồi đó 🌱`);
 every(tick,1000);every(()=>{F.seen=Date.now();save()},10000)}


/* câu hỏi bật lên dùng chung cho cờ vua / nối hình */
function popQ(lid,title,cb){const QS=G._pq&&G._pq.lid===lid?G._pq:(G._pq={lid,list:C.shuffle(bank(lid).filter(q=>q.o&&q.o.length>=2)),i:0});if(!QS.list.length)return cb(false);
 const q=prep(QS.list[QS.i++%QS.list.length],4);const box=document.createElement('div');box.className='fm-qbox';
 box.innerHTML=`<div class="fm-qin"><div class="fm-qh">${title}</div><div class="gm-q">${C.esc(q.q)}</div><div class="gm-opts">${q.o.map((o,k)=>`<button class="gm-opt" data-k="${k}" style="--oc:${COL[k]}"><b>${'ABCD'[k]}</b><span>${C.esc(o)}</span></button>`).join('')}</div></div>`;
 document.body.appendChild(box);
 box.querySelectorAll('.gm-opt').forEach(b=>b.onclick=()=>{const k=+b.dataset.k;box.querySelectorAll('.gm-opt').forEach(x=>x.disabled=true);const ok=k===q.a;
  if(ok){b.classList.add('ok');sfx('ok')}else{b.classList.add('bad');box.querySelector(`.gm-opt[data-k="${q.a}"]`).classList.add('ok');sfx('bad')}
  setTimeout(()=>{box.remove();cb(ok)},ok?800:1800)})}

/* ================= CỜ VUA ================= */
const PV={p:100,n:300,b:310,r:500,q:900,k:0};
const GLYPH={k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟'};
function chessNew(){const r='rnbqkbnr';const b=[];for(let i=0;i<64;i++)b.push('');for(let c=0;c<8;c++){b[c]=r[c];b[8+c]='p';b[48+c]='P';b[56+c]=r[c].toUpperCase()}return{b,turn:'w',cas:{K:1,Q:1,k:1,q:1},ep:-1,half:0}}
const isW=p=>p&&p===p.toUpperCase(),colOf=p=>p?(isW(p)?'w':'b'):null;
function attacked(b,sq,by){const r=sq>>3,c=sq&7;const at=(rr,cc)=>rr>=0&&rr<8&&cc>=0&&cc<8?b[rr*8+cc]:null;const mine=p=>p&&colOf(p)===by;
 const pd=by==='w'?1:-1;for(const dc of[-1,1]){const p=at(r+pd,c+dc);if(mine(p)&&p.toLowerCase()==='p')return true}
 for(const[dr,dc]of[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]]){const p=at(r+dr,c+dc);if(mine(p)&&p.toLowerCase()==='n')return true}
 for(const[dr,dc]of[[1,1],[1,-1],[-1,1],[-1,-1],[1,0],[-1,0],[0,1],[0,-1]]){let rr=r+dr,cc=c+dc,d=1;while(rr>=0&&rr<8&&cc>=0&&cc<8){const p=b[rr*8+cc];if(p){if(mine(p)){const t=p.toLowerCase();if(t==='q'||(t==='k'&&d===1)||(t==='b'&&dr&&dc)||(t==='r'&&(!dr||!dc)))return true}break}rr+=dr;cc+=dc;d++}}
 return false}
function pseudo(S){const b=S.b,me=S.turn,out=[];const add=(f,t,x)=>out.push(Object.assign({f,t},x||{}));
 for(let f=0;f<64;f++){const p=b[f];if(!p||colOf(p)!==me)continue;const r=f>>3,c=f&7,t=p.toLowerCase();
  const slide=(dirs,one)=>{for(const[dr,dc]of dirs){let rr=r+dr,cc=c+dc;while(rr>=0&&rr<8&&cc>=0&&cc<8){const q=b[rr*8+cc];if(q&&colOf(q)===me)break;add(f,rr*8+cc);if(q||one)break;rr+=dr;cc+=dc}}};
  if(t==='p'){const d=me==='w'?-1:1,st=me==='w'?6:1,pr=me==='w'?0:7;const one=f+d*8;
   if(r+d>=0&&r+d<8&&!b[one]){add(f,one,{pro:(r+d)===pr});if(r===st&&!b[f+d*16])add(f,f+d*16,{dbl:1})}
   for(const dc of[-1,1]){const cc=c+dc;if(cc<0||cc>7)continue;const to=(r+d)*8+cc;if(b[to]&&colOf(b[to])!==me)add(f,to,{pro:(r+d)===pr});if(to===S.ep)add(f,to,{ep:1})}}
  else if(t==='n')slide([[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]],1);
  else if(t==='b')slide([[1,1],[1,-1],[-1,1],[-1,-1]]);
  else if(t==='r')slide([[1,0],[-1,0],[0,1],[0,-1]]);
  else if(t==='q')slide([[1,1],[1,-1],[-1,1],[-1,-1],[1,0],[-1,0],[0,1],[0,-1]]);
  else if(t==='k'){slide([[1,1],[1,-1],[-1,1],[-1,-1],[1,0],[-1,0],[0,1],[0,-1]],1);const op=me==='w'?'b':'w',home=me==='w'?60:4;
   if(f===home&&!attacked(b,f,op)){const K=me==='w'?'K':'k',Q=me==='w'?'Q':'q';
    if(S.cas[K]&&!b[f+1]&&!b[f+2]&&!attacked(b,f+1,op)&&!attacked(b,f+2,op))add(f,f+2,{cas:1});
    if(S.cas[Q]&&!b[f-1]&&!b[f-2]&&!b[f-3]&&!attacked(b,f-1,op)&&!attacked(b,f-2,op))add(f,f-2,{cas:1})}}}
 return out}
function makeMove(S,m){const b=S.b.slice(),p=b[m.f];const N={b,turn:S.turn==='w'?'b':'w',cas:Object.assign({},S.cas),ep:-1,cap:b[m.t]};
 b[m.t]=m.pro?(isW(p)?'Q':'q'):p;b[m.f]='';if(m.ep){const cs=m.t+(S.turn==='w'?8:-8);N.cap=b[cs];b[cs]=''}if(m.dbl)N.ep=(m.f+m.t)/2;
 if(m.cas){if(m.t>m.f){b[m.f+1]=b[m.f+3];b[m.f+3]=''}else{b[m.f-1]=b[m.f-4];b[m.f-4]=''}}
 if(p==='K'){N.cas.K=N.cas.Q=0}if(p==='k'){N.cas.k=N.cas.q=0}[[63,'K'],[56,'Q'],[7,'k'],[0,'q']].forEach(([sq,k])=>{if(m.f===sq||m.t===sq)N.cas[k]=0});return N}
const kingSq=(b,c)=>b.indexOf(c==='w'?'K':'k');
function legal(S){return pseudo(S).filter(m=>{const N=makeMove(S,m);return !attacked(N.b,kingSq(N.b,S.turn),N.turn)})}
function evalB(b){let s=0;for(let i=0;i<64;i++){const p=b[i];if(!p)continue;const r=i>>3,c=i&7;let v=PV[p.toLowerCase()]+(3.5-Math.abs(3.5-c))*4+(3.5-Math.abs(3.5-r))*3;if(p.toLowerCase()==='p')v+=(isW(p)?6-r:r-1)*6;s+=isW(p)?v:-v}return s}
function search(S,d,a,bt){const ms=legal(S);if(!ms.length)return attacked(S.b,kingSq(S.b,S.turn),S.turn==='w'?'b':'w')?(S.turn==='w'?-99999:99999):0;if(!d)return evalB(S.b);
 ms.sort((x,y)=>(S.b[y.t]?PV[S.b[y.t].toLowerCase()]:0)-(S.b[x.t]?PV[S.b[x.t].toLowerCase()]:0));
 if(S.turn==='w'){let v=-1e9;for(const m of ms){v=Math.max(v,search(makeMove(S,m),d-1,a,bt));a=Math.max(a,v);if(a>=bt)break}return v}
 let v=1e9;for(const m of ms){v=Math.min(v,search(makeMove(S,m),d-1,a,bt));bt=Math.min(bt,v);if(a>=bt)break}return v}
function bestMove(S,depth){const ms=C.shuffle(legal(S));let best=null,bv=S.turn==='w'?-1e9:1e9;for(const m of ms){const v=search(makeMove(S,m),depth-1,-1e9,1e9);if(S.turn==='w'?v>bv:v<bv){bv=v;best=m}}return best}
function chess(g,lid){G.cur='calm';startMusic('calm');
 shell(g,lid,`<div class="ch-menu"><h2>♟️ Cờ vua</h2><p>Em muốn chơi thế nào?</p><div class="row"><button class="btn mint" data-md="easy">🤖 Chơi với máy · Dễ</button><button class="btn sun" data-md="mid">🤖 Chơi với máy · Vừa</button><button class="btn pink" data-md="2p">👫 2 bạn cùng máy</button></div><p class="gm-tip">Cứ đi 5 nước, Cú Bông hỏi 1 câu. Trả lời đúng được 💡 gợi ý nước đi hay!</p></div>`);
 C.app.querySelectorAll('[data-md]').forEach(b=>b.onclick=()=>{sfx('tick');start(b.dataset.md)});
 function start(mode){let S=chessNew(),hist=[],sel=-1,moves=[],last=null,hints=1,right=0,asked=0,myMoves=0,over=false,hintM=null,think=false;
  const st=C.app.querySelector('.gm-stage');
  st.innerHTML=`<div class="hud"><span class="chip" id="chT"></span><span class="chip">💡 <b id="chH">1</b></span><span class="chip">✅ <b id="chR">0</b> câu đúng</span></div>
  <div class="ch-wrap"><div class="ch-b" id="chB"></div></div><div class="row"><button class="btn ghost" id="chU">↩ Đi lại</button><button class="btn sun" id="chHint">💡 Gợi ý</button><button class="btn ghost" id="chQ">🏳️ Kết thúc</button></div>
  <p class="gm-tip" id="chMsg">${mode==='2p'?'Bạn cầm quân trắng đi trước, rồi đổi cho bạn cầm quân đen.':'Em cầm quân trắng, đi trước nhé!'} Bấm vào quân cờ rồi bấm ô muốn đi.</p>`;
  const msg=t=>{const e=$('#chMsg');if(e)e.textContent=t};
  const draw=()=>{const B=$('#chB');if(!B)return;const inChk=attacked(S.b,kingSq(S.b,S.turn),S.turn==='w'?'b':'w');const ks=kingSq(S.b,S.turn);
   B.innerHTML=S.b.map((p,i)=>{const r=i>>3,c=i&7;const cls=['ch-sq',(r+c)%2?'dk':'lt'];if(i===sel)cls.push('sel');if(last&&(i===last.f||i===last.t))cls.push('last');if(inChk&&i===ks)cls.push('chk');if(hintM&&(i===hintM.f||i===hintM.t))cls.push('hint');
    const mv=moves.find(m=>m.t===i);return`<button class="${cls.join(' ')}" data-i="${i}">${p?`<span class="cz ${isW(p)?'w':'b'}">${GLYPH[p.toLowerCase()]}</span>`:''}${mv?`<i class="${p?'cap':'dot'}"></i>`:''}</button>`}).join('');
   B.querySelectorAll('.ch-sq').forEach(e=>e.onclick=()=>tap(+e.dataset.i));
   $('#chT').textContent=over?'🏁 Hết ván':(S.turn==='w'?'⚪ Lượt quân trắng':'⚫ Lượt quân đen')+(inChk?' · Chiếu!':'');$('#chH').textContent=hints;$('#chR').textContent=right};
  const human=()=>mode==='2p'||S.turn==='w';
  function tap(i){if(over||think||!human())return;const p=S.b[i];const mv=moves.find(m=>m.t===i);
   if(sel>=0&&mv){doMove(mv);return}
   if(p&&colOf(p)===S.turn){sel=i;moves=legal(S).filter(m=>m.f===i);sfx('tick');if(!moves.length)msg('Quân này chưa đi được, chọn quân khác nha.')}else{sel=-1;moves=[]}draw()}
  function doMove(m){hist.push({S,last});const cap=S.b[m.t]||m.ep;S=makeMove(S,m);last=m;sel=-1;moves=[];hintM=null;sfx(cap?'pop':'tick');if(m.cas)msg('Nhập thành! 🏰');else if(m.pro)msg('Tốt đi tới cuối bàn, phong thành Hậu! 👑');
   draw();if(checkEnd())return;
   const wasHuman=mode==='2p'||hist[hist.length-1].S.turn==='w';if(wasHuman){myMoves++;if(myMoves%5===0){asked++;think=true;popQ(lid,'🦉 Cú Bông hỏi: trả lời đúng được 1 💡 gợi ý!',ok=>{think=false;if(ok){right++;hints++;msg('Đúng rồi! Em có thêm 1 💡.')}else msg('Chưa đúng, lần sau cố lên nha!');draw();next()});return}}
   next()}
  function next(){if(over)return;if(mode!=='2p'&&S.turn==='b'){think=true;msg('🤖 Máy đang nghĩ…');later(()=>{if(!$('#chB'))return;let m;const ms=legal(S);
    if(mode==='easy'){const caps=ms.filter(x=>S.b[x.t]);m=Math.random()<.5&&caps.length?caps[Math.random()*caps.length|0]:(Math.random()<.6?bestMove(S,1):ms[Math.random()*ms.length|0])}else m=bestMove(S,2);
    think=false;if(m){hist.push({S,last});const cap=S.b[m.t];S=makeMove(S,m);last=m;sfx(cap?'pop':'tick');msg(cap?'Máy vừa ăn quân của em! Cẩn thận nha.':'Tới lượt em!');draw();checkEnd()}},450)}}
  function checkEnd(){const ms=legal(S);const chk=attacked(S.b,kingSq(S.b,S.turn),S.turn==='w'?'b':'w');if(ms.length)return false;over=true;draw();
   const winner=chk?(S.turn==='w'?'b':'w'):null;let score,title,sub,good;
   if(mode==='2p'){score=60+right*20;title=winner?(winner==='w'?'⚪ Quân trắng thắng!':'⚫ Quân đen thắng!'):'Hoà cờ!';sub=winner?'Chiếu hết! Cả hai bạn chơi giỏi lắm.':'Hết nước đi mà không bị chiếu.';good=true}
   else if(winner==='w'){score=(mode==='mid'?260:200)+right*20;title='🏆 Em thắng máy rồi!';sub='Chiếu hết! Em là kỳ thủ nhí tài ba.';good=true}
   else if(!winner){score=90+right*20;title='Hoà cờ!';sub='Ván cờ hay lắm.';good=true}
   else{score=30+right*20;title='Máy thắng mất rồi!';sub='Chơi lại để phục thù nha!';good=false}
   later(()=>endScreen(g,lid,score,title,sub+` Em trả lời đúng ${right}/${asked} câu.`,good,winner==='w'&&mode!=='2p'?'chess':null),1200);return true}
  $('#chU').onclick=()=>{if(think||over||!hist.length)return;let n=mode==='2p'?1:(S.turn==='w'?2:1);while(n--&&hist.length){const h=hist.pop();S=h.S;last=h.last}sel=-1;moves=[];hintM=null;sfx('whoosh');msg('Đã đi lại.');draw()};
  $('#chHint').onclick=()=>{if(think||over||!human())return;if(hints<1){sfx('bad');msg('Hết 💡 rồi! Đi thêm để Cú Bông hỏi câu mới nhé.');return}hints--;hintM=bestMove(S,2);sfx('bell');msg('Gợi ý: đi quân ở ô vàng tới ô vàng kia!');draw()};
  $('#chQ').onclick=()=>{if(over)return;over=true;endScreen(g,lid,20+right*20,'Kết thúc ván cờ',`Em trả lời đúng ${right}/${asked} câu.`,false)};
  draw()}}

/* ================= NỐI HÌNH (kiểu Pikachu, hình của mình) ================= */
const TILES=['🐶','🐱','🐼','🐰','🦊','🐸','🐵','🐧','🦁','🐯','🐨','🐷','🐮','🐔','🦄','🐙','🐢','🦋','🖥️','⌨️','🖱️','🖨️','💾','📁','🎧','📷','💡','🔋'];
function pairs(g,lid){G.cur='happy';startMusic('happy');const small=innerWidth<640;const R=small?8:7,Cc=small?6:10;let level=1,score=0,hints=3,shuf=2,right=0,asked=0,matched=0,sel=null,tLeft=0,paused=false,busy=false,grid=[];
 shell(g,lid,`<div class="hud"><span class="chip">🎯 Màn <b id="pkL">1</b></span><span class="chip">⭐ <b id="pkS">0</b></span><span class="chip">💡 <b id="pkH">3</b></span><span class="chip">🔀 <b id="pkX">2</b></span></div><div class="pk-time"><b id="pkT"></b></div>
 <div class="pk-wrap"><div class="pk" id="pk" style="--c:${Cc+2};--r:${R+2}"></div><svg class="pk-line" id="pkLine"></svg></div>
 <div class="row"><button class="btn sun" id="pkHint">💡 Gợi ý</button><button class="btn ghost" id="pkShuf">🔀 Xáo hình</button></div><p class="gm-tip">Nối 2 hình giống nhau bằng đường đi không quá 2 lần rẽ. Cứ nối 6 cặp, Cú Bông hỏi 1 câu: đúng được thêm 💡 và thời gian!</p>`);
 const total=()=>Math.max(150,240-(level-1)*40);
 const deal=()=>{const n=R*Cc/2;const kinds=C.shuffle(TILES.slice()).slice(0,Math.min(TILES.length,Math.ceil(n/2)+level));let arr=[];for(let i=0;i<n;i++){const k=kinds[i%kinds.length];arr.push(k,k)}arr=C.shuffle(arr);
  grid=[];for(let r=0;r<R+2;r++){grid.push([]);for(let c=0;c<Cc+2;c++)grid[r].push(r>0&&r<=R&&c>0&&c<=Cc?arr.pop():null)}};
 const draw=()=>{const B=$('#pk');if(!B)return;B.innerHTML=grid.map((row,r)=>row.map((t,c)=>`<button class="pk-t${t?'':' em'}${sel&&sel[0]===r&&sel[1]===c?' sel':''}" data-r="${r}" data-c="${c}" ${t?'':'tabindex="-1"'}>${t||''}</button>`).join('')).join('');
  B.querySelectorAll('.pk-t:not(.em)').forEach(e=>e.onclick=()=>tap(+e.dataset.r,+e.dataset.c));hud()};
 const hud=()=>{$('#pkL').textContent=level;$('#pkS').textContent=score;$('#pkH').textContent=hints;$('#pkX').textContent=shuf};
 // tìm đường nối tối đa 2 lần rẽ (BFS theo số lần rẽ)
 function path(a,b){const H=R+2,W=Cc+2;const D=[[0,1],[1,0],[0,-1],[-1,0]];const best={};const Q=[];for(let d=0;d<4;d++)Q.push([a[0],a[1],d,0,[[a[0],a[1]]]]);
  while(Q.length){const [r,c,d,t,pts]=Q.shift();let rr=r+D[d][0],cc=c+D[d][1];while(rr>=0&&rr<H&&cc>=0&&cc<W){if(rr===b[0]&&cc===b[1])return[...pts,[rr,cc]];if(grid[rr][cc])break;const key=rr+','+cc+','+d;if(best[key]!=null&&best[key]<=t){rr+=D[d][0];cc+=D[d][1];continue}best[key]=t;
    if(t<2)for(let nd=0;nd<4;nd++)if(nd!==d&&(nd+2)%4!==d)Q.push([rr,cc,nd,t+1,[...pts,[rr,cc]]]);rr+=D[d][0];cc+=D[d][1]}}return null}
 function findPair(){const cells=[];grid.forEach((row,r)=>row.forEach((t,c)=>{if(t)cells.push([r,c])}));for(let i=0;i<cells.length;i++)for(let j=i+1;j<cells.length;j++){const a=cells[i],b=cells[j];if(grid[a[0]][a[1]]===grid[b[0]][b[1]]){const p=path(a,b);if(p)return[a,b]}}return null}
 function line(pts){const B=$('#pk'),S=$('#pkLine');if(!B||!S)return;const br=B.getBoundingClientRect(),cw=br.width/(Cc+2),chh=br.height/(R+2);S.setAttribute('viewBox',`0 0 ${br.width} ${br.height}`);S.style.width=br.width+'px';S.style.height=br.height+'px';
  S.innerHTML=`<polyline points="${pts.map(([r,c])=>`${(c+.5)*cw},${(r+.5)*chh}`).join(' ')}" fill="none" stroke="#ff5f8b" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;later(()=>{if($('#pkLine'))$('#pkLine').innerHTML=''},350)}
 function tap(r,c){if(busy||paused||!grid[r][c])return;if(!sel){sel=[r,c];sfx('tick');draw();return}if(sel[0]===r&&sel[1]===c){sel=null;draw();return}
  const a=sel,b=[r,c];if(grid[a[0]][a[1]]!==grid[r][c]){sel=b;sfx('tick');draw();return}const p=path(a,b);if(!p){sfx('bad');sel=b;draw();return}
  line(p);sfx('coin');grid[a[0]][a[1]]=null;grid[r][c]=null;sel=null;score+=10;matched++;busy=true;later(()=>{busy=false;draw();after()},300)}
 function after(){if(!grid.some(row=>row.some(t=>t))){score+=Math.round(tLeft)*2;if(level>=3)return finish(true);level++;sfx('win');C.confetti();deal();tLeft=total();draw();return}
  if(matched%6===0){paused=true;asked++;popQ(lid,'🦉 Câu hỏi nhanh: đúng được 1 💡 và thêm 15 giây!',ok=>{paused=false;if(ok){right++;hints++;tLeft+=15;score+=20}hud()})}
  if(!findPair()){reshuffle(true)}}
 function reshuffle(auto){const ts=[];grid.forEach(row=>row.forEach(t=>{if(t)ts.push(t)}));const sh=C.shuffle(ts);grid=grid.map(row=>row.map(t=>t?sh.pop():null));sel=null;draw();if(auto&&!findPair())reshuffle(true)}
 $('#pkHint').onclick=()=>{if(paused)return;if(hints<1){sfx('bad');return}const p=findPair();if(!p)return reshuffle(true);hints--;sfx('bell');draw();p.forEach(([r,c])=>{const e=C.app.querySelector(`.pk-t[data-r="${r}"][data-c="${c}"]`);e&&e.classList.add('hint')});hud()};
 $('#pkShuf').onclick=()=>{if(paused||shuf<1){sfx('bad');return}shuf--;sfx('whoosh');reshuffle(true)};
 function finish(win){paused=true;endScreen(g,lid,score,win?'🏆 Em nối hết 3 màn!':'Hết giờ rồi!',`Em nối được ${matched} cặp, trả lời đúng ${right}/${asked} câu.`,win||matched>=20,win?'pairs':null)}
 deal();tLeft=total();draw();
 every(()=>{if(paused||!$('#pkT'))return;tLeft-=1;const t=$('#pkT');t.style.width=Math.max(0,tLeft/total()*100)+'%';t.parentNode.dataset.t=Math.max(0,Math.ceil(tLeft))+'s';if(tLeft<=0)finish(false)},1000)}

/* câu hỏi nhỏ dùng chung cho tô màu / vẽ tranh */
function miniQ(box,qs,onRight,onDone){let i=0;const ask=()=>{if(i>=qs.length){box.innerHTML='<div class="gm-q">Em đã trả lời hết câu hỏi! Tô vẽ thoả thích nhé 🎨</div>';return onDone&&onDone()}const q=qs[i];
  box.innerHTML=`<div class="gm-q"><small>Câu ${i+1}/${qs.length}</small><br>${C.esc(q.q)}</div><div class="gm-opts">${q.o.map((o,k)=>`<button class="gm-opt" data-k="${k}" style="--oc:${COL[k]}"><b>${'ABCD'[k]}</b><span>${C.esc(o)}</span></button>`).join('')}</div>`;
  box.querySelectorAll('.gm-opt').forEach(b=>b.onclick=()=>{const k=+b.dataset.k;box.querySelectorAll('.gm-opt').forEach(x=>x.disabled=true);if(k===q.a){b.classList.add('ok');sfx('ok');onRight(i)}else{b.classList.add('bad');box.querySelector(`.gm-opt[data-k="${q.a}"]`).classList.add('ok');sfx('bad')}i++;later(ask,k===q.a?700:1400)})};ask()}
const PAL=['#ff4d4d','#ff9f43','#ffd43b','#2ecf9a','#3aa0ff','#8a6cff','#ff6bd5','#8b5a2b','#ffffff','#1d2a4d','#9be07a','#7fd8ff'];

/* ================= TÔ MÀU ================= */
const PICS=[
 {name:'Góc học tập',svg:`<rect data-r x="0" y="0" width="400" height="220"/><rect data-r x="0" y="220" width="400" height="80"/><circle data-r cx="340" cy="50" r="28"/><rect data-r x="20" y="200" width="360" height="22" rx="6"/><rect data-r x="110" y="60" width="180" height="120" rx="10"/><rect data-r x="122" y="72" width="156" height="96" rx="4"/><rect data-r x="185" y="180" width="30" height="20"/><rect data-r x="120" y="232" width="150" height="30" rx="8"/><ellipse data-r cx="310" cy="248" rx="20" ry="26"/><rect data-r x="40" y="150" width="30" height="50" rx="6"/><circle data-r cx="55" cy="130" r="22"/>`},
 {name:'Chú Robot',svg:`<rect data-r x="0" y="0" width="400" height="300"/><rect data-r x="140" y="40" width="120" height="90" rx="20"/><circle data-r cx="175" cy="85" r="14"/><circle data-r cx="225" cy="85" r="14"/><rect data-r x="180" y="108" width="40" height="10" rx="5"/><rect data-r x="120" y="140" width="160" height="110" rx="18"/><rect data-r x="160" y="165" width="80" height="55" rx="8"/><rect data-r x="80" y="150" width="34" height="80" rx="14"/><rect data-r x="286" y="150" width="34" height="80" rx="14"/><rect data-r x="145" y="252" width="40" height="40" rx="8"/><rect data-r x="215" y="252" width="40" height="40" rx="8"/><circle data-r cx="200" cy="25" r="12"/>`},
 {name:'Tên lửa vũ trụ',svg:`<rect data-r x="0" y="0" width="400" height="300"/><circle data-r cx="70" cy="60" r="30"/><circle data-r cx="330" cy="230" r="40"/><path data-r d="M200 30 C240 70 250 130 245 200 L155 200 C150 130 160 70 200 30Z"/><circle data-r cx="200" cy="110" r="22"/><path data-r d="M155 160 L115 225 L158 205Z"/><path data-r d="M245 160 L285 225 L242 205Z"/><path data-r d="M170 200 L200 270 L230 200Z"/>`}];
function coloring(g,lid){G.cur='calm';startMusic('calm');const pic=PICS[Math.random()*PICS.length|0];const qs=bank(lid).map(q=>prep(q,3)).slice(0,GQ);let unlocked=3,col=PAL[0],right=0,filled=new Set();
 shell(g,lid,`<div class="art-wrap"><div><div class="hud"><span class="chip">🎨 ${pic.name}</span><span class="chip">🖌️ Đã tô <b id="cf">0</b></span><span class="chip">⭐ <b id="cs">0</b></span></div><svg class="cbook" id="cb" viewBox="0 0 400 300">${pic.svg}</svg><div class="pal" id="pal"></div><div class="row"><button class="btn sun" id="cdone">✅ Hoàn thành bức tranh</button></div></div><div class="gm-side"><p class="gm-tip">Trả lời đúng để mở thêm <b>hộp màu mới</b> nhé! Chọn màu rồi chạm vào hình để tô.</p><div id="cq"></div></div></div>`);
 const regs=[...C.app.querySelectorAll('#cb [data-r]')];regs.forEach((r,k)=>{r.setAttribute('fill','#fff');r.setAttribute('stroke','#1d2a4d');r.setAttribute('stroke-width','3');r.onclick=()=>{r.setAttribute('fill',col);sfx('pop');filled.add(k);$('#cf').textContent=filled.size}});
 const pal=()=>{$('#pal').innerHTML=PAL.map((c,k)=>`<button class="pc ${c===col?'sel':''}" data-c="${c}" ${k>=unlocked?'disabled':''} style="background:${k<unlocked?c:'#ddd'}" aria-label="Màu ${k+1}">${k>=unlocked?'🔒':''}</button>`).join('');C.app.querySelectorAll('#pal .pc').forEach(b=>b.onclick=()=>{col=b.dataset.c;sfx('tick');pal()})};pal();
 miniQ($('#cq'),qs,()=>{right++;unlocked=Math.min(PAL.length,unlocked+2);$('#cs').textContent=right*10;pal();C.confetti()},()=>{unlocked=PAL.length;pal()});
 $('#cdone').onclick=()=>{if(filled.size<Math.ceil(regs.length*.6)){$('#cdone').textContent=`Tô thêm vài chỗ nữa nhé (${filled.size}/${regs.length})`;sfx('bad');return}endScreen(g,lid,right*10+30,'Bức tranh đẹp quá! 🎨',`Em trả lời đúng ${right} câu và tô ${filled.size} mảng màu (thưởng 30 điểm).`,true,'art')}}

/* ================= VẼ TRANH ================= */
const DRAW_TOPICS=['Vẽ góc học tập có máy tính, bàn phím và chuột','Vẽ chiếc điện thoại thông minh em mơ ước','Vẽ chú robot đang dùng máy tính','Vẽ lớp học tin học của em','Vẽ trang Web về con vật em yêu thích','Vẽ chiếc máy tính tương lai'];
const STICK=['🖥️','⌨️','🖱️','💻','📱','🖨️','🎧','🤖','⭐','🌈','🦉','🌸'];
function drawing(g,lid){G.cur='calm';startMusic('calm');const qs=bank(lid).map(q=>prep(q,3)).slice(0,GQ);let unlocked=4,stUn=3,col=PAL[9],size=6,mode='pen',stk=null,right=0,strokes=0;
 shell(g,lid,`<div class="art-wrap"><div><div class="gm-q" style="margin-bottom:8px">🖍️ Đề bài: <b>${DRAW_TOPICS[Math.random()*DRAW_TOPICS.length|0]}</b></div><div class="rc-wrap" style="background:#fff"><canvas id="cv" style="height:min(50vh,380px);background:#fff;touch-action:none;border:3px dashed #c9d2ea;border-radius:16px"></canvas></div><div class="pal" id="pal"></div><div class="pal" id="tools"></div><div class="row"><button class="btn ghost" id="dclr">🧽 Xoá hết</button><button class="btn ghost" id="dsave">💾 Lưu tranh</button><button class="btn sun" id="ddone">✅ Hoàn thành</button></div></div><div class="gm-side"><p class="gm-tip">Trả lời đúng để mở thêm <b>màu</b> và <b>hình dán</b> nhé!</p><div id="dq"></div></div></div>`);
 const S=cvsSetup(),x=S.x;x.fillStyle='#fff';x.fillRect(0,0,S.W,S.H);
 const pal=()=>{$('#pal').innerHTML=PAL.map((c,k)=>`<button class="pc ${mode==='pen'&&c===col?'sel':''}" data-c="${c}" ${k>=unlocked?'disabled':''} style="background:${k<unlocked?c:'#ddd'}">${k>=unlocked?'🔒':''}</button>`).join('');
  $('#tools').innerHTML=[3,6,12].map(s=>`<button class="pc tl ${mode==='pen'&&size===s?'sel':''}" data-s="${s}"><i style="width:${s+2}px;height:${s+2}px"></i></button>`).join('')+`<button class="pc tl ${mode==='er'?'sel':''}" data-er>🧽</button>`+STICK.map((s,k)=>`<button class="pc tl ${mode==='st'&&stk===s?'sel':''}" data-st="${s}" ${k>=stUn?'disabled':''}>${k<stUn?s:'🔒'}</button>`).join('');
  C.app.querySelectorAll('#pal [data-c]').forEach(b=>b.onclick=()=>{col=b.dataset.c;mode='pen';sfx('tick');pal()});C.app.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{size=+b.dataset.s;mode='pen';pal()});
  C.app.querySelector('[data-er]').onclick=()=>{mode='er';pal()};C.app.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{stk=b.dataset.st;mode='st';sfx('tick');pal()})};pal();
 let dn=false,lx,ly;const P=e=>{const r=S.cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
 S.cv.onpointerdown=e=>{e.preventDefault();const [X,Y]=P(e);if(mode==='st'){x.font='44px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(stk,X,Y);sfx('pop');strokes++;return}dn=true;lx=X;ly=Y;S.cv.setPointerCapture(e.pointerId)};
 S.cv.onpointermove=e=>{if(!dn)return;const [X,Y]=P(e);x.strokeStyle=mode==='er'?'#fff':col;x.lineWidth=mode==='er'?22:size;x.lineCap='round';x.beginPath();x.moveTo(lx,ly);x.lineTo(X,Y);x.stroke();lx=X;ly=Y;strokes++};
 S.cv.onpointerup=S.cv.onpointercancel=()=>dn=false;
 G._rs&&removeEventListener('resize',G._rs);G._rs=null;   // giữ nguyên tranh khi đổi kích thước
 $('#dclr').onclick=()=>{x.fillStyle='#fff';x.fillRect(0,0,S.W,S.H);strokes=0};
 $('#dsave').onclick=()=>{const a=document.createElement('a');a.download='tranh-cua-em.png';a.href=S.cv.toDataURL('image/png');a.click()};
 miniQ($('#dq'),qs,()=>{right++;unlocked=Math.min(PAL.length,unlocked+2);stUn=Math.min(STICK.length,stUn+2);pal();C.confetti()},()=>{unlocked=PAL.length;stUn=STICK.length;pal()});
 $('#ddone').onclick=()=>{if(strokes<40){$('#ddone').textContent='Vẽ thêm chút nữa nhé ✏️';sfx('bad');return}endScreen(g,lid,right*10+30,'Hoạ sĩ nhí tài ba! 🖼️',`Em trả lời đúng ${right} câu và hoàn thành bức tranh (thưởng 30 điểm).`,true,'art')}}

G.shopBtn=()=>{C=C||window.IC3;const p=shop();return`<button class="btn sun" id="gshop">🛍️ Cửa hàng & Huy hiệu · 🪙 ${p.shop.coins} xu</button>`};
})();
